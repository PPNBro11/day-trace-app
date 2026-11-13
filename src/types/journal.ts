export const CATEGORY_IDS = [
  "walk",
  "food",
  "work",
  "social",
  "rest",
  "other",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface JournalCategory {
  id: CategoryId;
  label: string;
}

export const MOOD_IDS = [
  "amazing",
  "happy",
  "neutral",
  "sad",
  "angry",
] as const;

export type MoodId = (typeof MOOD_IDS)[number];

export interface JournalMood {
  id: MoodId;
  label: string;
  emoji: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  entryDate: string;
  category: CategoryId;
  /** Local-only. Never include this field in a remote sync payload. */
  mood: MoodId | null;
  promptId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PhotoAttachment {
  id: string;
  entryId: string;
  /** Absolute `file://` URI resolved at read time. */
  localUri: string;
  createdAt: string;
}

/**
 * A photo copied into the app's drafts folder but not yet attached to a saved
 * entry. The relative path survives app-container changes; the local URI is
 * only used while the editor is open.
 */
export interface DraftPhoto {
  id: string;
  draftSessionId: string;
  relativePath: string;
  localUri: string;
}

export interface PhotoChanges {
  draftSessionId: string | null;
  added: DraftPhoto[];
  removedIds: string[];
}

export type EditorPhoto =
  | { kind: "saved"; attachment: PhotoAttachment }
  | { kind: "draft"; photo: DraftPhoto };

export interface JournalEntryWithAttachments extends JournalEntry {
  attachments: PhotoAttachment[];
}

export interface JournalEntryInput {
  title: string;
  content: string;
  category: CategoryId;
  mood: MoodId | null;
  promptId?: string | null;
}

export interface JournalEntryUpdate {
  title: string;
  content: string;
  category: CategoryId;
  mood: MoodId | null;
}

export interface DailyPrompt {
  id: string;
  text: string;
}
