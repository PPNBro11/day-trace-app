import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { MOODS } from "@/constants/moods";
import { useTheme } from "@/theme/ThemeProvider";
import { radius, spacing, typography } from "@/theme/tokens";
import type { JournalMood, MoodId } from "@/types/journal";

const EMOJI_SIZE = 28;
const EMOJI_LINE_HEIGHT = 36;
const LABEL_SIZE = 11;
const SELECTED_SCALE = 1.07;
const TILE_GAP = spacing.sm;
const ROW_VERTICAL_PADDING = spacing.sm;
const TILE_SPRING = {
  damping: 16,
  stiffness: 260,
  mass: 0.7,
};

type MoodSelectorProps = {
  value: MoodId | null;
  onChange: (mood: MoodId) => void;
};

type MoodTileProps = {
  mood: JournalMood;
  selected: boolean;
  onSelect: (mood: MoodId) => void;
};

function MoodTile({ mood, selected, onSelect }: MoodTileProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(selected ? SELECTED_SCALE : 1);

  useEffect(() => {
    if (reduceMotion) {
      scale.value = selected ? SELECTED_SCALE : 1;
      return;
    }

    scale.value = withSpring(selected ? SELECTED_SCALE : 1, TILE_SPRING);
  }, [reduceMotion, scale, selected]);

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.tileWrapper, scaleStyle]}>
      <Pressable
        onPress={() => onSelect(mood.id)}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={mood.label}
        className="min-h-[44px] items-center justify-center"
        style={{
          flexGrow: 1,
          borderRadius: radius.lg,
          borderWidth: selected ? 2 : 1,
          borderColor: selected
            ? colors.mood.selectedBorder
            : colors.border,
          backgroundColor: selected
            ? colors.mood.selectedBackground
            : colors.surface.DEFAULT,
          paddingHorizontal: spacing.xs,
          paddingVertical: spacing.sm + 2,
        }}
      >
        <Text
          accessible={false}
          importantForAccessibility="no"
          allowFontScaling={false}
          style={styles.emoji}
        >
          {mood.emoji}
        </Text>
        <Text
          style={[
            styles.label,
            {
              color: selected
                ? colors.mood.selectedLabel
                : colors.content.secondary,
            },
          ]}
        >
          {mood.label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function MoodSelector({ value, onChange }: MoodSelectorProps) {
  const handleSelect = (mood: MoodId) => {
    if (mood === value) {
      return;
    }

    void Haptics.selectionAsync().catch(() => {});
    onChange(mood);
  };

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="How are you feeling?"
      style={styles.row}
    >
      {MOODS.map((mood) => (
        <MoodTile
          key={mood.id}
          mood={mood}
          selected={mood.id === value}
          onSelect={handleSelect}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    columnGap: TILE_GAP,
    paddingVertical: ROW_VERTICAL_PADDING,
  },
  tileWrapper: {
    flex: 1,
  },
  emoji: {
    fontSize: EMOJI_SIZE,
    lineHeight: EMOJI_LINE_HEIGHT,
    includeFontPadding: false,
    textAlign: "center",
  },
  label: {
    marginTop: spacing.xs,
    fontFamily: typography.families.semiBold,
    fontSize: LABEL_SIZE,
    includeFontPadding: false,
    textAlign: "center",
  },
});
