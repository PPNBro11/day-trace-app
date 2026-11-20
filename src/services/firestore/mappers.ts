import { Timestamp } from "firebase/firestore";

import { isCategoryId } from "../../constants/categories";
import { isMoodId } from "../../constants/moods";
import { MAX_PHOTOS_PER_ENTRY } from "../../constants/photos";
import { isPhotoPathForEntry } from "../storage/photoPaths";
import type {
  JournalEntryWithAttachments,
  PhotoAttachment,
} from "../../types/journal";
import { todayKey } from "../../utils/date";

/** The shape DayTrace writes to users/{uid}/entries/{entryId}. */
export interface JournalEntryDocument {
  title: string;
  content: string;
  entryDate: string;
  category: string;
  mood: string | null;
  promptId: string | null;
  photos: PhotoAttachmentDocument[];
}

export interface PhotoAttachmentDocument {
  id: string;
  /** Relative path inside the app's document directory. */
  localPath?: string;
  /** Legacy Firebase Storage URL from older app versions. */
  url?: string;
  createdAt: string;
}

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  return value as UnknownRecord;
}

function isTimestamp(value: unknown): value is Timestamp {
  return value instanceof Timestamp;
}

/**
 * Firestore timestamps become ISO strings so every existing date helper and
 * component keeps working unchanged. Strings are accepted for the brief window
 * where `serverTimestamp()` has not resolved locally yet.
 */
export function timestampToIso(value: unknown): string {
  if (isTimestamp(value)) {
    return value.toDate().toISOString();
  }

  if (typeof value === "string") {
    return value;
  }

  const record = asRecord(value);
  const toDate = record?.toDate;

  if (typeof toDate === "function") {
    const date = (toDate as () => Date).call(value);

    if (date instanceof Date && !Number.isNaN(date.getTime())) {
      return date.toISOString();
    }
  }

  return new Date(0).toISOString();
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

/**
 * Maps one photo record. A local path is only accepted when it belongs to this
 * owner and entry, which stops a malformed document from pointing the UI at
 * another account's file. Legacy `url` records remain readable.
 */
export function mapPhotoDocument(
  value: unknown,
  owner: { uid: string; entryId: string },
): PhotoAttachment | null {
  const record = asRecord(value);

  if (!record) {
    return null;
  }

  const id = nonEmptyString(record.id);

  if (!id) {
    return null;
  }

  const candidateLocalPath = nonEmptyString(record.localPath);
  const remoteUrl =
    nonEmptyString(record.url) ?? nonEmptyString(record.remoteUrl);
  const localPath =
    candidateLocalPath &&
    isPhotoPathForEntry(candidateLocalPath, owner.uid, owner.entryId)
      ? candidateLocalPath
      : null;

  if (!localPath && !remoteUrl) {
    return null;
  }

  return {
    id,
    localPath,
    remoteUrl,
    createdAt: timestampToIso(record.createdAt),
  };
}

export function mapEntryDocument(
  id: string,
  value: unknown,
  uid: string,
): JournalEntryWithAttachments {
  const data = asRecord(value) ?? {};
  const entryDate = asString(data.entryDate);
  const photoValues = Array.isArray(data.photos) ? data.photos : [];

  return {
    id,
    title: asString(data.title),
    content: asString(data.content),
    entryDate:
      /^\d{4}-\d{2}-\d{2}$/.test(entryDate) ? entryDate : todayKey(),
    category: isCategoryId(data.category) ? data.category : "other",
    mood: isMoodId(data.mood) ? data.mood : null,
    promptId: typeof data.promptId === "string" ? data.promptId : null,
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
    attachments: photoValues
      .map((photo) => mapPhotoDocument(photo, { uid, entryId: id }))
      .filter((photo): photo is PhotoAttachment => photo !== null)
      .slice(0, MAX_PHOTOS_PER_ENTRY),
  };
}

export function toPhotoAttachmentDocument(
  photo: PhotoAttachment,
): PhotoAttachmentDocument {
  const document: PhotoAttachmentDocument = {
    id: photo.id,
    createdAt: photo.createdAt,
  };

  if (photo.localPath) {
    document.localPath = photo.localPath;
  }

  if (photo.remoteUrl) {
    document.url = photo.remoteUrl;
  }

  return document;
}
