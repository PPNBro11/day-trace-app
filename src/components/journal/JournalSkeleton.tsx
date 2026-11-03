import { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getFloatingTabBarSpace } from "@/constants/navigation";

function SkeletonBlock({
  width,
  height,
  radiusClassName = "rounded-md",
}: {
  width: number | `${number}%`;
  height: number;
  radiusClassName?: string;
}) {
  return (
    <View
      className={`bg-divider ${radiusClassName}`}
      style={{ width, height }}
    />
  );
}

export function JournalSkeleton() {
  const insets = useSafeAreaInsets();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    let mounted = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) {
          setReduceMotion(enabled);
        }
      })
      .catch(() => {});

    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(1);
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.55,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [opacity, reduceMotion]);

  return (
    <View className="flex-1 bg-background">
      <Animated.View
        accessible
        accessibilityLabel="Loading your journal"
        style={{
          flex: 1,
          paddingTop: insets.top + 16,
          paddingBottom: getFloatingTabBarSpace(insets.bottom, 24),
          opacity,
        }}
      >
        <View className="px-xl">
          <SkeletonBlock width={170} height={12} />
          <View className="mt-md flex-row items-end justify-between">
            <SkeletonBlock
              width={180}
              height={44}
              radiusClassName="rounded-lg"
            />
            <SkeletonBlock
              width={112}
              height={36}
              radiusClassName="rounded-pill"
            />
          </View>
          <View className="mt-lg">
            <SkeletonBlock width="72%" height={16} />
          </View>
        </View>

        <View className="mt-xl flex-row px-xl" style={{ columnGap: 6 }}>
          {Array.from({ length: 7 }, (_, index) => (
            <View
              key={index}
              className="flex-1 items-center rounded-xl border border-border bg-surface py-sm"
              style={{ height: 76 }}
            >
              <SkeletonBlock width={26} height={12} />
              <View className="mt-sm">
                <SkeletonBlock width={20} height={20} />
              </View>
            </View>
          ))}
        </View>

        <View className="mt-xl px-xl">
          <SkeletonBlock
            width="100%"
            height={104}
            radiusClassName="rounded-xxl"
          />
        </View>

        <View className="mt-xl px-xl">
          {Array.from({ length: 3 }, (_, index) => (
            <View key={index} className="mb-lg flex-row">
              <View className="w-6" />
              <View className="flex-1">
                <SkeletonBlock
                  width="100%"
                  height={124}
                  radiusClassName="rounded-xxl"
                />
              </View>
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}
