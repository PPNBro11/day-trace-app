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
  mood: MoodId | null;
  promptId: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * A photo referenced by a journal entry. New photos are stored on this device
 * in the app's document directory; only this metadata is written to Firestore.
 */
export interface PhotoAttachment {
  id: string;
  /**
   * Path relative to the app's document directory:
   * journal-photos/users/{uid}/journal/{entryId}/{photoId}.jpg
   *
   * Null for photos uploaded by older app versions to Firebase Storage.
   */
  localPath: string | null;
  /**
   * Legacy Firebase Storage download URL. New photos never set this; it is
   * kept so older entries can still render when the object is reachable.
   */
  remoteUrl: string | null;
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
  /** Photos that still exist in the editor and must stay on the entry. */
  kept: PhotoAttachment[];
  /** Newly picked photos that have not been saved to the entry folder yet. */
  added: DraftPhoto[];
  /** Saved photos the user removed; their local files are deleted after the write. */
  removed: PhotoAttachment[];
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
