import { getCategory, isCategoryId } from "../constants/categories";
import { isMoodId } from "../constants/moods";
import type {
  CategoryId,
  JournalEntry,
  JournalEntryInput,
  JournalEntryUpdate,
  JournalEntryWithAttachments,
  MoodId,
  PhotoAttachment,
} from "../types/journal";
import { addDaysToKey, todayKey } from "../utils/date";
import { createId } from "../utils/id";
import { getDatabase } from "./database";

interface JournalEntryRow {
  id: string;
  title: string;
  content: string;
  entry_date: string;
  category: string;
  mood: string | null;
  prompt_id: string | null;
  created_at: string;
  updated_at: string;
}

interface PhotoAttachmentRow {
  id: string;
  entry_id: string;
  local_uri: string;
  created_at: string;
}

function mapEntry(row: JournalEntryRow): JournalEntry {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    entryDate: row.entry_date,
    category: getCategory(row.category).id,
    mood: isMoodId(row.mood) ? row.mood : null,
    promptId: row.prompt_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapAttachment(row: PhotoAttachmentRow): PhotoAttachment {
  return {
    id: row.id,
    entryId: row.entry_id,
    localUri: row.local_uri,
    createdAt: row.created_at,
  };
}

async function getAttachmentsByEntry(
  entryIds: string[],
): Promise<Map<string, PhotoAttachment[]>> {
  const attachmentsByEntry = new Map<string, PhotoAttachment[]>();

  if (entryIds.length === 0) {
    return attachmentsByEntry;
  }

  const database = await getDatabase();
  const placeholders = entryIds.map(() => "?").join(", ");
  const rows = await database.getAllAsync<PhotoAttachmentRow>(
    `SELECT id, entry_id, local_uri, created_at
     FROM photo_attachments
     WHERE entry_id IN (${placeholders})
     ORDER BY created_at ASC`,
    ...entryIds,
  );

  for (const row of rows) {
    const attachment = mapAttachment(row);
    const existing = attachmentsByEntry.get(attachment.entryId) ?? [];
    existing.push(attachment);
    attachmentsByEntry.set(attachment.entryId, existing);
  }

  return attachmentsByEntry;
}

function withAttachments(
  entries: JournalEntry[],
  attachmentsByEntry: Map<string, PhotoAttachment[]>,
): JournalEntryWithAttachments[] {
  return entries.map((entry) => ({
    ...entry,
    attachments: attachmentsByEntry.get(entry.id) ?? [],
  }));
}

export async function getEntriesForDate(
  entryDate: string,
): Promise<JournalEntryWithAttachments[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<JournalEntryRow>(
    `SELECT id, title, content, entry_date, category, mood, prompt_id, created_at, updated_at
     FROM journal_entries
     WHERE entry_date = ?
     ORDER BY created_at ASC`,
    entryDate,
  );

  const entries = rows.map(mapEntry);
  const attachmentsByEntry = await getAttachmentsByEntry(
    entries.map((entry) => entry.id),
  );

  return withAttachments(entries, attachmentsByEntry);
}

export async function getEntryById(
  id: string,
): Promise<JournalEntryWithAttachments | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<JournalEntryRow>(
    `SELECT id, title, content, entry_date, category, mood, prompt_id, created_at, updated_at
     FROM journal_entries
     WHERE id = ?`,
    id,
  );

  if (!row) {
    return null;
  }

  const entry = mapEntry(row);
  const attachmentsByEntry = await getAttachmentsByEntry([entry.id]);

  return withAttachments([entry], attachmentsByEntry)[0];
}

export async function getEntryDates(): Promise<string[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<{ entry_date: string }>(
    `SELECT DISTINCT entry_date
     FROM journal_entries
     ORDER BY entry_date ASC`,
  );

  return rows.map((row) => row.entry_date);
}

/**
 * The newest entry in the journal, used by Home when there is no entry from a
 * previous year to resurface. Returns null only when the journal is empty.
 */
export async function getMostRecentEntry(): Promise<JournalEntryWithAttachments | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<JournalEntryRow>(
    `SELECT id, title, content, entry_date, category, mood, prompt_id, created_at, updated_at
     FROM journal_entries
     ORDER BY entry_date DESC, created_at DESC
     LIMIT 1`,
  );

  if (!row) {
    return null;
  }

  const entry = mapEntry(row);
  const attachmentsByEntry = await getAttachmentsByEntry([entry.id]);

  return withAttachments([entry], attachmentsByEntry)[0];
}

export async function createEntry(
  input: JournalEntryInput,
  entryDate: string,
): Promise<JournalEntry> {
  const database = await getDatabase();
  const now = new Date().toISOString();
  const category: CategoryId = isCategoryId(input.category)
    ? input.category
    : "other";
  const mood: MoodId | null = isMoodId(input.mood) ? input.mood : null;

  const entry: JournalEntry = {
    id: createId(),
    title: input.title.trim(),
    content: input.content.trim(),
    entryDate,
    category,
    mood,
    promptId: input.promptId ?? null,
    createdAt: now,
    updatedAt: now,
  };

  await database.runAsync(
    `INSERT INTO journal_entries
       (id, title, content, entry_date, category, mood, prompt_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    entry.id,
    entry.title,
    entry.content,
    entry.entryDate,
    entry.category,
    entry.mood,
    entry.promptId,
    entry.createdAt,
    entry.updatedAt,
  );

  return entry;
}

export async function updateEntry(
  id: string,
  input: JournalEntryUpdate,
): Promise<void> {
  const database = await getDatabase();
  const category: CategoryId = isCategoryId(input.category)
    ? input.category
    : "other";
  const mood: MoodId | null = isMoodId(input.mood) ? input.mood : null;

  const result = await database.runAsync(
    `UPDATE journal_entries
     SET title = ?, content = ?, category = ?, mood = ?, updated_at = ?
     WHERE id = ?`,
    input.title.trim(),
    input.content.trim(),
    category,
    mood,
    new Date().toISOString(),
    id,
  );

  if (result.changes === 0) {
    throw new Error("Journal entry could not be found.");
  }
}

export async function deleteEntry(id: string): Promise<void> {
  const database = await getDatabase();

  await database.withTransactionAsync(async () => {
    await database.runAsync("DELETE FROM journal_entries WHERE id = ?", id);
  });
}

export async function getStreak(): Promise<number> {
  const dates = await getEntryDates();

  if (dates.length === 0) {
    return 0;
  }

  const latest = dates[dates.length - 1];
  const today = todayKey();
  const yesterday = addDaysToKey(today, -1);

  if (latest !== today && latest !== yesterday) {
    return 0;
  }

  const dateSet = new Set(dates);
  let streak = 0;
  let cursor = latest;

  while (dateSet.has(cursor)) {
    streak += 1;
    cursor = addDaysToKey(cursor, -1);
  }

  return streak;
}
