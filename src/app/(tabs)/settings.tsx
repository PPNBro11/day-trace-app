import { useLayoutEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import LogOut from "lucide-react-native/icons/log-out";
import Moon from "lucide-react-native/icons/moon";
import Trash from "lucide-react-native/icons/trash";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { AuthBanner } from "@/components/auth/AuthBanner";
import { DeleteAccountModal } from "@/components/auth/DeleteAccountModal";
import { getFloatingTabBarSpace } from "@/constants/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { describeAuthError } from "@/services/auth/authErrors";
import { signOutUser } from "@/services/auth/authService";
import type { ThemePreference } from "@/services/settingsService";
import { useTheme } from "@/theme/ThemeProvider";

function getInitials(displayName: string | null, email: string | null): string {
  const name = displayName?.trim();

  if (name) {
    const parts = name.split(/\s+/);
    const first = parts[0]?.[0] ?? "";
    const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
    const initials = `${first}${last}`.toUpperCase();

    if (initials) {
      return initials;
    }
  }

  return email?.trim()[0]?.toUpperCase() ?? "?";
}

function getProviderLabel(providerId: string | undefined): string | null {
  if (providerId === "password") {
    return "Email account";
  }

  return null;
}


const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const SEGMENT_PADDING = 4;
const SEGMENT_SPRING = {
  damping: 20,
  stiffness: 200,
  mass: 0.9,
};

const styles = StyleSheet.create({
  selection: {
    position: "absolute",
    top: SEGMENT_PADDING,
    bottom: SEGMENT_PADDING,
    left: 0,
    borderRadius: 999,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
});

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { colors, preference, setPreference, syncError } = useTheme();
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const translateX = useSharedValue(0);
  const hasPositionedRef = useRef(false);
  const previousWidthRef = useRef(0);

  const activeIndex = Math.max(
    THEME_OPTIONS.findIndex((option) => option.value === preference),
    0,
  );
  const segmentWidth =
    trackWidth > SEGMENT_PADDING * 2
      ? (trackWidth - SEGMENT_PADDING * 2) / THEME_OPTIONS.length
      : 0;

  useLayoutEffect(() => {
    if (segmentWidth <= 0) {
      return;
    }

    const targetX = SEGMENT_PADDING + activeIndex * segmentWidth;
    const widthChanged = previousWidthRef.current !== segmentWidth;

    if (!hasPositionedRef.current || reduceMotion || widthChanged) {
      translateX.value = targetX;
    } else {
      translateX.value = withSpring(targetX, SEGMENT_SPRING);
    }

    hasPositionedRef.current = true;
    previousWidthRef.current = segmentWidth;
  }, [activeIndex, reduceMotion, segmentWidth, translateX]);

  const selectionStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const handleTrackLayout = (event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  };

  const displayName =
    user?.displayName?.trim() ||
    user?.email?.split("@")[0] ||
    "DayTrace member";
  const accountEmail = user?.email ?? "No email on file";
  const providerLabel = getProviderLabel(user?.providerData[0]?.providerId);

  const handleSignOut = async () => {
    if (signingOut) {
      return;
    }

    setSigningOut(true);
    setSignOutError(null);

    try {
      await signOutUser();
      // The route guard returns the app to the authentication screens.
    } catch (error) {
      setSignOutError(
        describeAuthError(
          error,
          "We couldn't sign you out. Please try again.",
        ),
      );
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + 24,
          paddingBottom: getFloatingTabBarSpace(insets.bottom, 32),
        }}
      >
        <Text className="text-hero font-display-heavy text-content-primary">
          Settings
        </Text>

        <Text className="mt-xxxl text-caption font-body-medium uppercase tracking-widest text-accent-text">
          Account
        </Text>

        <View className="mt-md rounded-xxl border border-border bg-surface p-xl">
          <View className="flex-row items-center">
            {user?.photoURL ? (
              <Image
                source={{ uri: user.photoURL }}
                style={[
                  styles.avatar,
                  { backgroundColor: colors.surface.secondary },
                ]}
                contentFit="cover"
                accessibilityLabel="Profile photo"
                transition={150}
              />
            ) : (
              <View className="h-[60px] w-[60px] items-center justify-center rounded-full bg-primary-apricot">
                <Text className="text-card font-heading text-accent-text">
                  {getInitials(user?.displayName ?? null, user?.email ?? null)}
                </Text>
              </View>
            )}
            <View className="ml-lg flex-1">
              <Text
                className="text-card font-heading text-content-primary"
                numberOfLines={1}
              >
                {displayName}
              </Text>
              <Text
                className="mt-xs text-secondary text-content-secondary"
                numberOfLines={1}
              >
                {accountEmail}
              </Text>
              {providerLabel ? (
                <Text className="mt-xs text-caption font-body-medium uppercase tracking-widest text-accent-text">
                  {providerLabel}
                </Text>
              ) : null}
            </View>
          </View>

          {signOutError ? (
            <View className="mt-lg">
              <AuthBanner message={signOutError} />
            </View>
          ) : null}

          <Pressable
            onPress={handleSignOut}
            disabled={signingOut}
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            accessibilityState={{ disabled: signingOut, busy: signingOut }}
            className="mt-xl min-h-[48px] flex-row items-center justify-center rounded-pill border border-border bg-surface-elevated px-xl active:opacity-70"
          >
            {signingOut ? (
              <ActivityIndicator color={colors.content.secondary} />
            ) : (
              <>
                <LogOut
                  color={colors.content.secondary}
                  size={18}
                  strokeWidth={2}
                />
                <Text className="ml-sm text-secondary font-heading text-content-primary">
                  Sign out
                </Text>
              </>
            )}
          </Pressable>
        </View>

        <Text className="mt-xxxl text-caption font-body-medium uppercase tracking-widest text-accent-text">
          Appearance
        </Text>

        <View className="mt-md rounded-xxl border border-border bg-surface p-xl">
          <View className="flex-row items-center">
            <View className="h-[60px] w-[60px] items-center justify-center rounded-full bg-primary-apricot">
              <Moon color={colors.accent.text} size={26} strokeWidth={2} />
            </View>
            <View className="ml-lg flex-1">
              <Text className="text-card font-heading text-content-primary">
                Theme
              </Text>
              <Text className="mt-xs text-secondary text-content-secondary">
                Match your device or choose a look.
              </Text>
            </View>
          </View>

          <View
            accessibilityRole="radiogroup"
            onLayout={handleTrackLayout}
            className="mt-xl flex-row rounded-pill bg-surface-secondary p-xs"
          >
            {segmentWidth > 0 ? (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.selection,
                  {
                    width: segmentWidth,
                    backgroundColor: colors.primary.dark,
                  },
                  selectionStyle,
                ]}
              />
            ) : null}

            {THEME_OPTIONS.map((option) => {
              const isSelected = option.value === preference;

              return (
                <Pressable
                  key={option.value}
                  onPress={() => setPreference(option.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={`Use ${option.label.toLowerCase()} theme`}
                  className="min-h-[44px] flex-1 items-center justify-center rounded-pill active:opacity-70"
                >
                  <Text
                    className={`text-secondary font-heading ${
                      isSelected
                        ? "text-content-on-primary"
                        : "text-content-secondary"
                    }`}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {syncError ? (
            <View className="mt-lg">
              <AuthBanner message={syncError} />
            </View>
          ) : null}
        </View>

        <Text className="mt-xxxl text-caption font-body-medium uppercase tracking-widest text-accent-text">
          Data &amp; privacy
        </Text>

        <View className="mt-md rounded-xxl border border-border bg-surface p-xl">
          <View className="flex-row items-center">
            <View
              className="h-[60px] w-[60px] items-center justify-center rounded-full"
              style={{ backgroundColor: `${colors.error}14` }}
            >
              <Trash color={colors.error} size={26} strokeWidth={2} />
            </View>
            <View className="ml-lg flex-1">
              <Text className="text-card font-heading text-content-primary">
                Delete account
              </Text>
              <Text className="mt-xs text-secondary text-content-secondary">
                Permanently remove your journal, photos and account.
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => setDeleteVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Delete my account"
            className="mt-xl min-h-[48px] flex-row items-center justify-center rounded-pill border px-xl active:opacity-70"
            style={{ borderColor: colors.error }}
          >
            <Text
              className="text-secondary font-heading"
              style={{ color: colors.error }}
            >
              Delete account
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <DeleteAccountModal
        visible={deleteVisible}
        email={user?.email ?? null}
        onClose={() => setDeleteVisible(false)}
      />
    </View>
  );
}
