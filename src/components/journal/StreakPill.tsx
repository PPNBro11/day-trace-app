import { Text, View } from "react-native";

import { formatStreakLabel } from "@/utils/format";

type StreakPillProps = {
  streak: number;
};

export function StreakPill({ streak }: StreakPillProps) {
  const label = formatStreakLabel(streak);

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={
        streak > 0
          ? `Current streak: ${streak} ${streak === 1 ? "day" : "days"}`
          : "No current streak"
      }
      className="rounded-pill bg-primary-soft px-lg py-sm"
    >
      <Text className="text-secondary font-heading text-content-primary">
        {label}
      </Text>
    </View>
  );
}
