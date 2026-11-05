import { Text, View } from "react-native";

import { getMood } from "@/constants/moods";
import type { MoodId } from "@/types/journal";

type MoodChipProps = {
  mood: MoodId | null;
};

export function MoodChip({ mood }: MoodChipProps) {
  const { emoji, label } = getMood(mood);

  return (
    <View className="flex-row items-center rounded-pill border border-border bg-surface-elevated px-lg py-xs">
      <Text
        accessible={false}
        importantForAccessibility="no"
        allowFontScaling={false}
        className="text-secondary"
        style={{ lineHeight: 20, includeFontPadding: false }}
      >
        {emoji}
      </Text>
      <Text className="ml-xs text-secondary font-body-medium text-content-secondary">
        {label}
      </Text>
    </View>
  );
}
