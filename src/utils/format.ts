const NUMBER_WORDS = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
];

export function numberToWord(value: number): string {
  if (value >= 0 && value < NUMBER_WORDS.length) {
    return NUMBER_WORDS[value];
  }
  return String(value);
}

/** Shared streak wording so Home and the Journal pill always agree. */
export function formatStreakLabel(streak: number): string {
  if (streak <= 0) {
    return "No streak yet";
  }
  return `${streak}-day streak`;
}
