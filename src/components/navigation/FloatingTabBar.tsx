import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { BottomTabBarProps } from "expo-router/js-tabs";

import {
  FLOATING_TAB_BAR_BOTTOM_OFFSET,
  FLOATING_TAB_BAR_BUBBLE_HEIGHT,
  FLOATING_TAB_BAR_BUBBLE_INSET,
  FLOATING_TAB_BAR_HEIGHT,
  FLOATING_TAB_BAR_HORIZONTAL_INSET,
} from "@/constants/navigation";
import { useTheme } from "@/theme/ThemeProvider";
import { typography } from "@/theme/tokens";

const ICON_SIZE = 22;
const COLOR_FADE_DURATION = 170;
const BUBBLE_STRETCH_DURATION = 90;
const BUBBLE_STRETCH_SCALE = 1.05;
const BUBBLE_RADIUS = FLOATING_TAB_BAR_BUBBLE_HEIGHT / 2;
const BAR_RADIUS = FLOATING_TAB_BAR_HEIGHT / 2;
const TAB_SPRING = {
  damping: 19,
  stiffness: 180,
  mass: 1,
};

type TabLayout = {
  x: number;
  width: number;
  height: number;
};

type TabDirection = "left" | "right";

type TabItemProps = {
  routeKey: string;
  routeName: string;
  index: number;
  total: number;
  focused: boolean;
  descriptor: BottomTabBarProps["descriptors"][string];
  onPress: (routeKey: string, focused: boolean) => void;
  onLongPress: (routeKey: string) => void;
  onLayout: (index: number, event: LayoutChangeEvent) => void;
};

function TabItem({
  routeKey,
  routeName,
  index,
  total,
  focused,
  descriptor,
  onPress,
  onLongPress,
  onLayout,
}: TabItemProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const colorProgress = useSharedValue(focused ? 1 : 0);
  const iconScale = useSharedValue(focused ? 1 : reduceMotion ? 1 : 0.9);

  const options = descriptor.options;
  const icon = options.tabBarIcon;
  const label =
    typeof options.tabBarLabel === "string"
      ? options.tabBarLabel
      : (options.title ?? routeName);
  const accessibilityLabel =
    options.tabBarAccessibilityLabel ?? label;

  useEffect(() => {
    if (reduceMotion) {
      colorProgress.value = focused ? 1 : 0;
      iconScale.value = 1;
      return;
    }

    colorProgress.value = withTiming(focused ? 1 : 0, {
      duration: COLOR_FADE_DURATION,
    });
    iconScale.value = withSpring(focused ? 1 : 0.9, TAB_SPRING);
  }, [colorProgress, focused, iconScale, reduceMotion]);

  const activeFadeStyle = useAnimatedStyle(() => ({
    opacity: colorProgress.value,
  }));
  const inactiveFadeStyle = useAnimatedStyle(() => ({
    opacity: 1 - colorProgress.value,
  }));
  const iconScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={`${accessibilityLabel}, tab ${index + 1} of ${total}`}
      accessibilityState={{ selected: focused }}
      onPress={() => onPress(routeKey, focused)}
      onLongPress={() => onLongPress(routeKey)}
      onLayout={(event) => onLayout(index, event)}
      style={styles.tab}
    >
      <Animated.View style={[styles.iconScale, iconScaleStyle]}>
        <View style={styles.iconStack}>
          <Animated.View style={inactiveFadeStyle}>
            {icon?.({
              focused,
              color: colors.content.secondary,
              size: ICON_SIZE,
            })}
          </Animated.View>
          <Animated.View
            pointerEvents="none"
            style={[styles.iconLayer, activeFadeStyle]}
          >
            {icon?.({
              focused,
              color: colors.primary.DEFAULT,
              size: ICON_SIZE,
            })}
          </Animated.View>
        </View>
      </Animated.View>

      <View style={styles.labelStack}>
        <Animated.Text
          numberOfLines={1}
          allowFontScaling
          style={[
            styles.label,
            { color: colors.content.secondary },
            inactiveFadeStyle,
          ]}
        >
          {label}
        </Animated.Text>
        <Animated.Text
          numberOfLines={1}
          allowFontScaling
          style={[
            styles.label,
            styles.activeLabel,
            { color: colors.tabBar.activeLabel },
            activeFadeStyle,
          ]}
        >
          {label}
        </Animated.Text>
      </View>
    </Pressable>
  );
}

export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const { colors, shadows, blurTint } = useTheme();
  const safeAreaInsets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [tabLayouts, setTabLayouts] = useState<(TabLayout | undefined)[]>([]);
  const [travelDirection, setTravelDirection] =
    useState<TabDirection>("right");
  const translateX = useSharedValue(0);
  const stretch = useSharedValue(1);
  const previousIndexRef = useRef(state.index);
  const hasPositionedRef = useRef(false);

  const activeIndex = state.index;
  const activeLayout = tabLayouts[activeIndex];
  const bubbleWidth = activeLayout
    ? Math.max(
        activeLayout.width - FLOATING_TAB_BAR_BUBBLE_INSET * 2,
        44,
      )
    : 0;

  const handleTabLayout = useCallback(
    (index: number, event: LayoutChangeEvent) => {
      const { x, width, height } = event.nativeEvent.layout;

      setTabLayouts((current) => {
        const existing = current[index];

        if (
          existing &&
          existing.x === x &&
          existing.width === width &&
          existing.height === height
        ) {
          return current;
        }

        const next = [...current];
        next[index] = { x, width, height };
        return next;
      });
    },
    [],
  );

  useLayoutEffect(() => {
    if (!activeLayout) {
      return;
    }

    const nextWidth = Math.max(
      activeLayout.width - FLOATING_TAB_BAR_BUBBLE_INSET * 2,
      44,
    );
    const targetX = activeLayout.x + (activeLayout.width - nextWidth) / 2;
    const indexChanged = previousIndexRef.current !== activeIndex;

    if (indexChanged) {
      setTravelDirection(targetX >= translateX.value ? "right" : "left");
    }

    if (reduceMotion || !hasPositionedRef.current || !indexChanged) {
      translateX.value = targetX;
      stretch.value = 1;
    } else {
      translateX.value = withSpring(targetX, TAB_SPRING);
      stretch.value = withSequence(
        withTiming(BUBBLE_STRETCH_SCALE, {
          duration: BUBBLE_STRETCH_DURATION,
        }),
        withSpring(1, TAB_SPRING),
      );
    }

    previousIndexRef.current = activeIndex;
    hasPositionedRef.current = true;
  }, [activeIndex, activeLayout, reduceMotion, stretch, translateX]);

  const bubbleStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { scaleX: stretch.value },
    ],
  }));

  const handleTabPress = useCallback(
    (routeKey: string, focused: boolean) => {
      const event = emitter.emit({
        type: "tabPress",
        target: routeKey,
        canPreventDefault: true,
      });

      if (focused || event.defaultPrevented) {
        return;
      }

      void Haptics.impactAsync(
        Haptics.ImpactFeedbackStyle.Light,
      ).catch(() => {});

      navigateToTab(routeKey);
    },
    [emitter, navigateToTab],
  );

  const handleTabLongPress = useCallback(
    (routeKey: string) => {
      emitter.emit({ type: "tabLongPress", target: routeKey });
    },
    [emitter],
  );

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          bottom:
            Math.max(insets.bottom, safeAreaInsets.bottom, 0) +
            FLOATING_TAB_BAR_BOTTOM_OFFSET,
          left: FLOATING_TAB_BAR_HORIZONTAL_INSET,
          right: FLOATING_TAB_BAR_HORIZONTAL_INSET,
        },
        Platform.OS === "android"
          ? {
              backgroundColor: colors.glass.fallback,
              elevation: shadows.tabBar.elevation,
            }
          : { boxShadow: shadows.tabBar.boxShadow },
      ]}
    >
      {Platform.OS !== "android" ? (
        <View pointerEvents="none" style={styles.glassClip}>
          <BlurView
            tint={blurTint}
            intensity={65}
            style={StyleSheet.absoluteFill}
          />
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: colors.glass.tint,
                opacity: colors.glass.opacity,
              },
            ]}
          />
        </View>
      ) : null}

      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          styles.border,
          { borderColor: colors.glass.borderStrong },
        ]}
      />

      <View style={styles.content}>
        {activeLayout ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.bubble,
              {
                width: bubbleWidth,
                backgroundColor: colors.primary.apricot,
                transformOrigin:
                  travelDirection === "right" ? "right center" : "left center",
              },
              bubbleStyle,
            ]}
          />
        ) : null}

        {state.routes.map((route, index) => (
          <TabItem
            key={route.key}
            routeKey={route.key}
            routeName={route.name}
            index={index}
            total={state.routes.length}
            focused={index === activeIndex}
            descriptor={descriptors[route.key]}
            onPress={handleTabPress}
            onLongPress={handleTabLongPress}
            onLayout={handleTabLayout}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    height: FLOATING_TAB_BAR_HEIGHT,
    borderRadius: BAR_RADIUS,
    zIndex: 20,
  },
  glassClip: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: BAR_RADIUS,
    overflow: "hidden",
  },
  border: {
    borderRadius: BAR_RADIUS,
    borderWidth: 1,
  },
  content: {
    flex: 1,
    flexDirection: "row",
  },
  tab: {
    flex: 1,
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  iconScale: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  iconStack: {
    width: ICON_SIZE,
    height: ICON_SIZE,
  },
  iconLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  labelStack: {
    position: "relative",
    alignItems: "center",
    marginTop: 2,
  },
  label: {
    fontFamily: typography.families.semiBold,
    fontSize: 11,
    lineHeight: 14,
    includeFontPadding: false,
    textAlign: "center",
  },
  activeLabel: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  bubble: {
    position: "absolute",
    top: (FLOATING_TAB_BAR_HEIGHT - FLOATING_TAB_BAR_BUBBLE_HEIGHT) / 2,
    left: 0,
    borderRadius: BUBBLE_RADIUS,
  },
});
