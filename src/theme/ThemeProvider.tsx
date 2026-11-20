import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  AccessibilityInfo,
  Animated,
  Appearance,
  Platform,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import * as SystemUI from "expo-system-ui";
import { vars } from "nativewind";

import { useAuth } from "@/contexts/AuthContext";
import { isCurrentUser } from "@/services/auth/authInstance";
import {
  cacheThemePreference,
  fetchThemePreference,
  getCachedThemePreference,
  saveThemePreference,
  type ThemePreference,
} from "@/services/settingsService";
import {
  palette,
  themeShadows,
  themeVariables,
  type AppColors,
  type ShadowSet,
  type ThemeScheme,
} from "@/theme/tokens";

type ThemeContextValue = {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  scheme: ThemeScheme;
  colors: AppColors;
  shadows: ShadowSet;
  ready: boolean;
  statusBarStyle: "light" | "dark";
  keyboardAppearance: "light" | "dark";
  blurTint: "light" | "dark";
  /** Set when the chosen theme could not be synced to the account. */
  syncError: string | null;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const CROSS_FADE_DURATION = 180;

/** A store that never changes: only the client/server snapshot differs. */
const subscribeToNothing = () => () => {};

/**
 * `Appearance.setColorScheme` exists on iOS and Android but not in
 * react-native-web, where the browser owns the colour scheme.
 */
function applyColorScheme(preference: ThemePreference): void {
  if (typeof Appearance.setColorScheme !== "function") {
    return;
  }

  Appearance.setColorScheme(preference === "system" ? "auto" : preference);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { uid, initializing } = useAuth();
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] =
    useState<ThemePreference>("system");
  const [ready, setReady] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  // The web build is server-rendered in the light theme, so the first client
  // render has to match it before we can trust `useColorScheme`. Without this
  // React reports a hydration mismatch on every page load. `useSyncExternalStore`
  // gives us the "client only" signal without an extra state update.
  const hasMounted = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const [overlayColor, setOverlayColor] = useState<string | null>(null);
  // A state initialiser keeps the Animated.Value stable without reading a ref
  // during render (and unlike `useAnimatedValue`, it also works on web).
  const [overlayOpacity] = useState(() => new Animated.Value(0));
  const previousScheme = useRef<ThemeScheme>(
    systemScheme === "dark" ? "dark" : "light",
  );
  const themeRequest = useRef(0);

  const scheme: ThemeScheme = hasMounted
    ? preference === "system"
      ? systemScheme === "dark"
        ? "dark"
        : "light"
      : preference
    : "light";

  // Load the cached theme first (instant, offline-friendly), then reconcile
  // with the account's Firestore preference. Signed-out users always start in
  // the system theme so one account's choice never leaks into another's.
  useEffect(() => {
    if (initializing) {
      return;
    }

    let mounted = true;
    const requestId = themeRequest.current + 1;
    themeRequest.current = requestId;

    const isLatest = () =>
      mounted &&
      requestId === themeRequest.current &&
      (uid === null || isCurrentUser(uid));

    const apply = (nextPreference: ThemePreference) => {
      applyColorScheme(nextPreference);
      setPreferenceState(nextPreference);
    };

    const load = async () => {
      if (!uid) {
        if (mounted) {
          apply("system");
          setSyncError(null);
          setReady(true);
        }
        return;
      }

      // The cached theme is enough to reveal the app; the network read below
      // must never hold the splash screen open.
      const cached = await getCachedThemePreference(uid);

      if (!mounted) {
        return;
      }

      if (cached) {
        apply(cached);
      }

      setSyncError(null);
      setReady(true);

      try {
        const remote = await fetchThemePreference(uid);

        if (!remote || !isLatest()) {
          return;
        }

        apply(remote);
        void cacheThemePreference(uid, remote);
      } catch (error) {
        // The cached theme keeps working; the journal is unaffected.
        console.warn("Could not load the account's theme preference", error);
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, [initializing, uid]);

  const setPreference = useCallback(
    (nextPreference: ThemePreference) => {
      applyColorScheme(nextPreference);
      setPreferenceState(nextPreference);
      setSyncError(null);

      if (!uid) {
        return;
      }

      void saveThemePreference(uid, nextPreference).catch(
        (error: unknown) => {
          console.warn("Could not save the theme preference", error);

          if (isCurrentUser(uid)) {
            setSyncError(
              "Your theme is saved on this device, but it couldn't sync to your account.",
            );
          }
        },
      );
    },
    [uid],
  );

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(palette[scheme].background).catch(
      () => {},
    );
  }, [scheme]);

  useEffect(() => {
    const previous = previousScheme.current;

    if (previous === scheme || !ready) {
      previousScheme.current = scheme;
      return;
    }

    previousScheme.current = scheme;
    let active = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduceMotion) => {
        if (!active) {
          return;
        }

        if (reduceMotion) {
          setOverlayColor(null);
          return;
        }

        setOverlayColor(palette[previous].background);
        overlayOpacity.setValue(1);
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: CROSS_FADE_DURATION,
          useNativeDriver: Platform.OS !== "web",
        }).start(({ finished }) => {
          if (active && finished) {
            setOverlayColor(null);
          }
        });
      })
      .catch(() => {});

    return () => {
      active = false;
      overlayOpacity.stopAnimation();
    };
  }, [overlayOpacity, ready, scheme]);

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      preference,
      setPreference,
      scheme,
      colors: palette[scheme],
      shadows: themeShadows[scheme],
      ready,
      statusBarStyle: scheme === "dark" ? "light" : "dark",
      keyboardAppearance: scheme,
      blurTint: scheme,
      syncError,
    }),
    [preference, ready, scheme, setPreference, syncError],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      <View style={[styles.root, vars(themeVariables[scheme])]}>
        {children}
        {overlayColor ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.overlay,
              { backgroundColor: overlayColor, opacity: overlayOpacity },
            ]}
          />
        ) : null}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider.");
  }

  return context;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
});
