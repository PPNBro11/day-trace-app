import { StyleSheet, Text, View } from "react-native";
import Check from "lucide-react-native/icons/check";

import { useTheme } from "@/theme/ThemeProvider";
import { radius, spacing, typography } from "@/theme/tokens";
import { toDateKey } from "@/utils/date";
import { formatStreakLabel } from "@/utils/format";

type WeekDotsProps = {
  days: Date[];
  today: string;
  entryDates: ReadonlySet<string>;
  streak: number;
};

function describeDay(
  weekday: string,
  isToday: boolean,
  isFuture: boolean,
  isWritten: boolean,
): string {
  if (isWritten) {
    return `${weekday}, written`;
  }

  if (isToday) {
    return `${weekday}, today, nothing written yet`;
  }

  return isFuture ? `${weekday}, not yet` : `${weekday}, nothing written`;
}

export function WeekDots({ days, today, entryDates, streak }: WeekDotsProps) {
  const { colors } = useTheme();

  return (
    <View
      accessible={false}
      style={[
        styles.card,
        { borderColor: colors.border, backgroundColor: colors.surface.DEFAULT },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.label, { color: colors.content.primary }]}>
          This week
        </Text>
        <Text style={[styles.streak, { color: colors.content.secondary }]}>
          {formatStreakLabel(streak)}
        </Text>
      </View>

      <View style={styles.days}>
        {days.map((day) => {
          const dateKey = toDateKey(day);
          const isToday = dateKey === today;
          const isFuture = dateKey > today;
          const isWritten = entryDates.has(dateKey);
          const weekday = day.toLocaleDateString(undefined, {
            weekday: "long",
          });

          return (
            <View
              key={dateKey}
              accessible
              accessibilityRole="text"
              accessibilityLabel={describeDay(
                weekday,
                isToday,
                isFuture,
                isWritten,
              )}
              style={styles.day}
            >
              <View
                style={[
                  styles.ring,
                  isToday
                    ? {
                        borderWidth: 2,
                        borderColor: colors.primary.DEFAULT,
                      }
                    : null,
                ]}
              >
                <View
                  style={[
                    styles.dot,
                    isWritten
                      ? {
                          backgroundColor: colors.primary.DEFAULT,
                          borderColor: colors.primary.DEFAULT,
                        }
                      : {
                          borderColor: colors.border,
                        },
                  ]}
                >
                  {isWritten ? (
                    <Check
                      color={colors.content.onPrimary}
                      size={15}
                      strokeWidth={3}
                    />
                  ) : (
                    <Text
                      maxFontSizeMultiplier={1.3}
                      style={[
                        styles.initial,
                        {
                          color: isFuture
                            ? colors.content.muted
                            : colors.accent.text,
                        },
                      ]}
                    >
                      {weekday.charAt(0)}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.xxl,
    padding: spacing.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    fontFamily: typography.families.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    includeFontPadding: false,
  },
  streak: {
    fontFamily: typography.families.body,
    fontSize: 14,
    lineHeight: 20,
    includeFontPadding: false,
  },
  days: {
    marginTop: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
  },
  day: {
    flex: 1,
    alignItems: "center",
  },
  ring: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  initial: {
    fontFamily: typography.families.semiBold,
    fontSize: 12,
    lineHeight: 16,
    includeFontPadding: false,
  },
});
