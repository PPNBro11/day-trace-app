import { addDaysToKey } from "./date";

/**
 * Counts consecutive journal days ending today or yesterday. A missing entry
 * today does not break the streak until the day is over.
 */
export function computeStreak(dates: readonly string[], today: string): number {
  if (dates.length === 0) {
    return 0;
  }

  const dateSet = new Set(dates);
  const latest = [...dateSet].sort().at(-1);

  if (!latest) {
    return 0;
  }

  const yesterday = addDaysToKey(today, -1);

  if (latest !== today && latest !== yesterday) {
    return 0;
  }

  let streak = 0;
  let cursor = latest;

  while (dateSet.has(cursor)) {
    streak += 1;
    cursor = addDaysToKey(cursor, -1);
  }

  return streak;
}
