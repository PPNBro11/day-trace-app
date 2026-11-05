import {
  MOOD_IDS,
  type JournalMood,
  type MoodId,
} from "../types/journal";

export const MOODS: JournalMood[] = [
  { id: "amazing", label: "Amazing", emoji: "😄" },
  { id: "happy", label: "Happy", emoji: "😊" },
  { id: "neutral", label: "Neutral", emoji: "😐" },
  { id: "sad", label: "Sad", emoji: "😔" },
  { id: "angry", label: "Angry", emoji: "😡" },
];

/** A brand-new entry starts on Neutral unless the user picks another mood. */
export const DEFAULT_NEW_ENTRY_MOOD: MoodId = "neutral";

const MOOD_MAP = new Map(MOODS.map((mood) => [mood.id, mood]));

export function isMoodId(value: unknown): value is MoodId {
  return (
    typeof value === "string" &&
    (MOOD_IDS as readonly string[]).includes(value)
  );
}

/**
 * Resolves a stored mood for display. Entries saved before moods existed keep
 * NULL, so they fall back to Neutral rather than showing no feeling at all.
 */
export function getMood(value: unknown): JournalMood {
  return isMoodId(value)
    ? (MOOD_MAP.get(value) ?? MOOD_MAP.get(DEFAULT_NEW_ENTRY_MOOD)!)
    : MOOD_MAP.get(DEFAULT_NEW_ENTRY_MOOD)!;
}
