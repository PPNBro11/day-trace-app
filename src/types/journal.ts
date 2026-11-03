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

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  entryDate: string;
  category: CategoryId;
  promptId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PhotoAttachment {
  id: string;
  entryId: string;
  localUri: string;
  createdAt: string;
}

export interface JournalEntryWithAttachments extends JournalEntry {
  attachments: PhotoAttachment[];
}

export interface JournalEntryInput {
  title: string;
  content: string;
  category: CategoryId;
  promptId?: string | null;
}

export interface JournalEntryUpdate {
  title: string;
  content: string;
  category: CategoryId;
}

export interface DailyPrompt {
  id: string;
  text: string;
}
