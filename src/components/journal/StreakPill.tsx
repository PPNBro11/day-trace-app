import { Text, View } from "react-native";

type StreakPillProps = {
  streak: number;
};

function getStreakLabel(streak: number): string {
  if (streak <= 0) {
    return "No streak yet";
  }
  return `${streak}-day streak`;
}

export function StreakPill({ streak }: StreakPillProps) {
  const label = getStreakLabel(streak);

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
