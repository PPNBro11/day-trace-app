import { useLayoutEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Moon from "lucide-react-native/icons/moon";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { getFloatingTabBarSpace } from "@/constants/navigation";
import type { ThemePreference } from "@/services/settingsService";
import { useTheme } from "@/theme/ThemeProvider";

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
});

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { colors, preference, setPreference } = useTheme();
  const reduceMotion = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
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
        </View>
      </ScrollView>
    </View>
  );
}
