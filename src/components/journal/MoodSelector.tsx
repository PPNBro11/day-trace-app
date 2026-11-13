import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";

import { MOODS } from "@/constants/moods";
import { useTheme } from "@/theme/ThemeProvider";
import { radius, spacing, typography } from "@/theme/tokens";
import type { JournalMood, MoodId } from "@/types/journal";

const EMOJI_SIZE = 34;
const EMOJI_LINE_HEIGHT = 42;
const LABEL_SIZE = 12;
const TILE_GAP = spacing.sm;
const ROW_VERTICAL_PADDING = spacing.sm;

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
  const { colors, scheme } = useTheme();

  return (
    <Pressable
      onPress={() => onSelect(mood.id)}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={mood.label}
      className="flex-1 items-center justify-center active:opacity-80"
      style={[
        styles.tile,
        {
          borderWidth: selected ? 2 : 1,
          borderColor: selected
            ? colors.mood.selectedBorder
            : colors.border,
          backgroundColor: selected
            ? colors.mood.selectedBackground
            : colors.surface.DEFAULT,
        },
        selected
          ? {
              shadowColor: colors.mood.selectedBorder,
              shadowOpacity: scheme === "dark" ? 0.32 : 0.18,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 4 },
              elevation: 3,
            }
          : null,
      ]}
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
  tile: {
    minHeight: 76,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm + 2,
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
