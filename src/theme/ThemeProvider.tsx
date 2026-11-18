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

import {
  getThemePreference,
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
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] =
    useState<ThemePreference>("system");
  const [ready, setReady] = useState(false);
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

  const scheme: ThemeScheme = hasMounted
    ? preference === "system"
      ? systemScheme === "dark"
        ? "dark"
        : "light"
      : preference
    : "light";

  useEffect(() => {
    let mounted = true;

    getThemePreference()
      .then((storedPreference) => {
        if (!mounted) {
          return;
        }

        applyColorScheme(storedPreference);
        setPreferenceState(storedPreference);
      })
      .catch((error: unknown) => {
        console.warn("Could not load theme preference", error);
      })
      .finally(() => {
        if (mounted) {
          setReady(true);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const setPreference = useCallback((nextPreference: ThemePreference) => {
    applyColorScheme(nextPreference);
    setPreferenceState(nextPreference);

    void saveThemePreference(nextPreference).catch((error: unknown) => {
      console.warn("Could not save theme preference", error);
    });
  }, []);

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
    }),
    [preference, ready, scheme, setPreference],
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
