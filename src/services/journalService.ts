import {
  deleteDoc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

import type {
  CategoryId,
  JournalEntry,
  JournalEntryInput,
  JournalEntryUpdate,
  JournalEntryWithAttachments,
  MoodId,
  PhotoAttachment,
  PhotoChanges,
} from "../types/journal";
import { isMoodId } from "../constants/moods";
import { isCategoryId } from "../constants/categories";
import { MAX_PHOTOS_PER_ENTRY } from "../constants/photos";
import { assertCurrentUser } from "./auth/authInstance";
import { assertOnline } from "./network/connectivity";
import { discardDraftSession } from "./attachmentService";
import {
  entriesCollection,
  entryDocument,
  newEntryDocument,
  requireFirestore,
} from "./firestore/collections";
import { mapEntryDocument, toPhotoAttachmentDocument } from "./firestore/mappers";
import {
  deleteEntryPhotoFolder,
  deleteEntryPhotoFolderQuietly,
  deleteLocalPhotoFilesQuietly,
  PhotoStorageError,
  saveDraftPhotos,
  type PhotoProgress,
} from "./storage/photoService";

const BATCH_LIMIT = 400;

/**
 * Every journal operation needs the signed-in owner *and* a connection. The
 * check fails before a request starts so the UI can show a clear message
 * instead of waiting for the Firebase SDK's retry window.
 */
async function assertReadyForCloud(uid: string): Promise<void> {
  assertCurrentUser(uid);
  await assertOnline();
}

function normaliseInput(input: JournalEntryInput | JournalEntryUpdate): {
  title: string;
  content: string;
  category: CategoryId;
  mood: MoodId | null;
} {
  return {
    title: input.title.trim(),
    content: input.content.trim(),
    category: isCategoryId(input.category) ? input.category : "other",
    mood: isMoodId(input.mood) ? input.mood : null,
  };
}

function assertPhotoCount(count: number): void {
  if (count > MAX_PHOTOS_PER_ENTRY) {
    throw new PhotoStorageError(
      "limit",
      `You can attach up to ${MAX_PHOTOS_PER_ENTRY} photos to one entry.`,
    );
  }
}

export async function getEntriesForDate(
  uid: string,
  entryDate: string,
): Promise<JournalEntryWithAttachments[]> {
  await assertReadyForCloud(uid);

  const snapshot = await getDocs(
    query(entriesCollection(uid), where("entryDate", "==", entryDate)),
  );

  return snapshot.docs
    .map((document) =>
      mapEntryDocument(document.id, document.data(), uid),
    )
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function getEntryById(
  uid: string,
  id: string,
): Promise<JournalEntryWithAttachments | null> {
  await assertReadyForCloud(uid);

  const snapshot = await getDoc(entryDocument(uid, id));

  return snapshot.exists()
    ? mapEntryDocument(snapshot.id, snapshot.data(), uid)
    : null;
}

export async function getEntryDates(uid: string): Promise<string[]> {
  await assertReadyForCloud(uid);

  const snapshot = await getDocs(
    query(entriesCollection(uid), orderBy("entryDate", "asc")),
  );
  const dates = new Set<string>();

  for (const document of snapshot.docs) {
    const entryDate = document.data().entryDate;

    if (typeof entryDate === "string" && entryDate.length > 0) {
      dates.add(entryDate);
    }
  }

  return [...dates].sort();
}

/**
 * Finds the newest entry without needing a composite index: locate the latest
 * `entryDate` with a single-field query, then reuse that day's entries so the
 * newest `createdAt` wins. Ordering by two fields would require a manually
 * deployed index, which made the home screen fail on fresh projects.
 */
export async function getMostRecentEntry(
  uid: string,
): Promise<JournalEntryWithAttachments | null> {
  await assertReadyForCloud(uid);

  const latest = await getDocs(
    query(entriesCollection(uid), orderBy("entryDate", "desc"), limit(1)),
  );

  if (latest.empty) {
    return null;
  }

  const latestDocument = latest.docs[0];
  const entryDate = latestDocument.data().entryDate;

  // A document without a usable date can still be the only thing we have.
  if (typeof entryDate !== "string" || entryDate.length === 0) {
    return mapEntryDocument(latestDocument.id, latestDocument.data(), uid);
  }

  const dayEntries = await getEntriesForDate(uid, entryDate);

  return dayEntries.length > 0
    ? dayEntries[dayEntries.length - 1]
    : mapEntryDocument(latestDocument.id, latestDocument.data(), uid);
}

/**
 * Saves photos into the new entry's local folder, then creates the Firestore
 * document. If the write fails, the local files written for this attempt are
 * removed so a retry cannot leave unreachable photos behind. Nothing is
 * reported as saved unless the document write succeeds.
 */
export async function createEntryWithPhotos(
  uid: string,
  input: JournalEntryInput,
  entryDate: string,
  photoChanges: PhotoChanges,
  onProgress?: PhotoProgress,
): Promise<JournalEntry> {
  await assertReadyForCloud(uid);

  const values = normaliseInput(input);
  const entryRef = newEntryDocument(uid);
  const saved: PhotoAttachment[] = [];

  try {
    if (photoChanges.added.length > 0) {
      if (!photoChanges.draftSessionId) {
        throw new PhotoStorageError(
          "missing",
          "The selected photos are no longer available. Please pick them again.",
        );
      }

      saved.push(
        ...(await saveDraftPhotos({
          uid,
          entryId: entryRef.id,
          photos: photoChanges.added,
          onProgress,
        })),
      );
    }

    assertPhotoCount(saved.length);
    const now = new Date().toISOString();

    await setDoc(entryRef, {
      title: values.title,
      content: values.content,
      entryDate,
      category: values.category,
      mood: values.mood,
      promptId: input.promptId ?? null,
      photos: saved.map(toPhotoAttachmentDocument),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (photoChanges.draftSessionId) {
      discardDraftSession(photoChanges.draftSessionId);
    }

    return {
      id: entryRef.id,
      title: values.title,
      content: values.content,
      entryDate,
      category: values.category,
      mood: values.mood,
      promptId: input.promptId ?? null,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    await deleteLocalPhotoFilesQuietly(saved.map((photo) => photo.localPath));
    await deleteEntryPhotoFolderQuietly(uid, entryRef.id);
    throw error;
  }
}

export async function updateEntry(
  uid: string,
  id: string,
  input: JournalEntryUpdate,
  photoChanges: PhotoChanges,
  onProgress?: PhotoProgress,
): Promise<void> {
  await assertReadyForCloud(uid);

  const values = normaliseInput(input);
  const saved: PhotoAttachment[] = [];
  const kept = photoChanges.kept.slice(0, MAX_PHOTOS_PER_ENTRY);

  try {
    if (photoChanges.added.length > 0) {
      if (!photoChanges.draftSessionId) {
        throw new PhotoStorageError(
          "missing",
          "The selected photos are no longer available. Please pick them again.",
        );
      }

      saved.push(
        ...(await saveDraftPhotos({
          uid,
          entryId: id,
          photos: photoChanges.added,
          onProgress,
        })),
      );
    }

    const photos = [...kept, ...saved];

    assertPhotoCount(photos.length);

    await updateDoc(entryDocument(uid, id), {
      title: values.title,
      content: values.content,
      category: values.category,
      mood: values.mood,
      photos: photos.map(toPhotoAttachmentDocument),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    await deleteLocalPhotoFilesQuietly(saved.map((photo) => photo.localPath));
    throw error;
  }

  if (photoChanges.draftSessionId) {
    discardDraftSession(photoChanges.draftSessionId);
  }

  // The document is already the source of truth. A failed local deletion is
  // logged and retried by account deletion rather than failing the save.
  await deleteLocalPhotoFilesQuietly(
    photoChanges.removed.map((photo) => photo.localPath),
  );
}

export async function deleteEntry(uid: string, id: string): Promise<void> {
  await assertReadyForCloud(uid);

  await deleteDoc(entryDocument(uid, id));

  try {
    await deleteEntryPhotoFolder(uid, id);
  } catch (error) {
    // The entry is gone from the journal; leftover files cannot be reached
    // from the UI and are cleaned up when the account is deleted.
    console.warn("Could not delete an entry's local photos", error);
  }
}

/** Deletes every entry document for a user, used by account deletion. */
export async function deleteAllEntries(uid: string): Promise<void> {
  await assertReadyForCloud(uid);

  const snapshot = await getDocs(entriesCollection(uid));
  const refs = snapshot.docs.map((document) => document.ref);
  const database = requireFirestore();

  for (let index = 0; index < refs.length; index += BATCH_LIMIT) {
    const batch = writeBatch(database);

    for (const ref of refs.slice(index, index + BATCH_LIMIT)) {
      batch.delete(ref);
    }

    await batch.commit();
  }
}
