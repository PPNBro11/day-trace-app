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
