import { Directory, File, Paths } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Platform } from "react-native";

import { MAX_PHOTOS_PER_ENTRY } from "@/constants/photos";
import type { DraftPhoto, PhotoAttachment } from "@/types/journal";

import {
  PHOTO_ROOT,
  isPhotoPathForUser,
  photoRelativePath,
} from "./photoPaths";

/**
 * Journal photos live in the app's document directory, which is private to the
 * app and survives restarts. Only metadata is written to Firestore.
 *
 * Layout:
 *   journal-photos/users/{uid}/journal/{entryId}/{photoId}.jpg
 */
const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.8;

export type PhotoStorageErrorCode =
  | "prepare"
  | "write"
  | "missing"
  | "delete"
  | "limit"
  | "unsupported";

export class PhotoStorageError extends Error {
  readonly code: PhotoStorageErrorCode;

  constructor(code: PhotoStorageErrorCode, message: string) {
    super(message);
    this.name = "PhotoStorageError";
    this.code = code;
  }
}

export type PhotoProgress = (
  completedPhotos: number,
  totalPhotos: number,
  currentFraction: number,
) => void;

function assertLocalStorageSupported(): void {
  if (Platform.OS === "web") {
    throw new PhotoStorageError(
      "unsupported",
      "Photos can only be attached in the mobile app.",
    );
  }
}

function entryDirectory(uid: string, entryId: string): Directory {
  return new Directory(
    Paths.document,
    PHOTO_ROOT,
    "users",
    uid,
    "journal",
    entryId,
  );
}

function userDirectory(uid: string): Directory {
  return new Directory(Paths.document, PHOTO_ROOT, "users", uid);
}

function fileFromRelativePath(localPath: string): File {
  return new File(Paths.document, ...localPath.split("/"));
}

/**
 * Resolves a Firestore photo record to a URI the image component can render.
 * Paths outside the signed-in user's folder are ignored so stale state from a
 * previous account cannot show another account's local file.
 */
export function resolvePhotoUri(
  photo: PhotoAttachment,
  currentUid?: string | null,
): string | null {
  if (Platform.OS === "web") {
    return photo.remoteUrl;
  }

  if (
    photo.localPath &&
    currentUid &&
    isPhotoPathForUser(photo.localPath, currentUid)
  ) {
    return fileFromRelativePath(photo.localPath).uri;
  }

  return photo.remoteUrl;
}

/**
 * Compresses each freshly picked draft into the permanent entry folder and
 * returns the metadata that belongs in Firestore. If one photo fails, files
 * already written by this call are removed so a retry starts clean.
 */
export async function saveDraftPhotos({
  uid,
  entryId,
  photos,
  onProgress,
}: {
  uid: string;
  entryId: string;
  photos: DraftPhoto[];
  onProgress?: PhotoProgress;
}): Promise<PhotoAttachment[]> {
  assertLocalStorageSupported();

  const total = Math.min(photos.length, MAX_PHOTOS_PER_ENTRY);

  if (total === 0) {
    return [];
  }

  const directory = entryDirectory(uid, entryId);

  try {
    directory.create({ intermediates: true, idempotent: true });
  } catch {
    throw new PhotoStorageError(
      "write",
      "There isn't enough space on this device to save photos.",
    );
  }

  const saved: PhotoAttachment[] = [];

  try {
    for (let index = 0; index < total; index += 1) {
      const draft = photos[index];

      onProgress?.(index, total, 0);

      const draftFile = new File(draft.localUri);

      if (!draftFile.exists) {
        throw new PhotoStorageError(
          "missing",
          "That photo is no longer available on this device. Please pick it again.",
        );
      }

      let compressedUri: string;

      try {
        const context = ImageManipulator.manipulate(draft.localUri, {
          maxWidth: MAX_DIMENSION,
          maxHeight: MAX_DIMENSION,
        });
        const image = await context.renderAsync();
        const result = await image.saveAsync({
          compress: JPEG_QUALITY,
          format: SaveFormat.JPEG,
        });

        compressedUri = result.uri;
      } catch {
        throw new PhotoStorageError(
          "prepare",
          "That photo couldn't be prepared. Please choose a different one.",
        );
      }

      const temporary = new File(compressedUri);
      const destination = new File(directory, `${draft.id}.jpg`);

      try {
        await temporary.copy(destination, { overwrite: true });
      } catch {
        throw new PhotoStorageError(
          "write",
          "That photo couldn't be saved to this device. Check your available storage and try again.",
        );
      } finally {
        try {
          if (temporary.exists) {
            temporary.delete();
          }
        } catch {
          // The compressed copy lives in the cache directory; the system can
          // reclaim it even if this best-effort cleanup fails.
        }
      }

      saved.push({
        id: draft.id,
        localPath: photoRelativePath(uid, entryId, draft.id),
        remoteUrl: null,
        createdAt: new Date().toISOString(),
      });

      onProgress?.(index + 1, total, 1);
    }

    return saved;
  } catch (error) {
    await deleteLocalPhotoFilesQuietly(saved.map((photo) => photo.localPath));

    if (error instanceof PhotoStorageError) {
      throw error;
    }

    throw new PhotoStorageError(
      "write",
      "That photo couldn't be saved to this device. Check your available storage and try again.",
    );
  }
}

/** Deletes local files by their relative paths. Missing files are ignored. */
export async function deleteLocalPhotoFiles(
  localPaths: (string | null)[],
): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  let failed = false;

  for (const localPath of localPaths) {
    if (!localPath) {
      continue;
    }

    try {
      const file = fileFromRelativePath(localPath);

      if (file.exists) {
        file.delete();
      }
    } catch (error) {
      failed = true;
      console.warn("Could not delete a local journal photo", error);
    }
  }

  if (failed) {
    throw new PhotoStorageError(
      "delete",
      "Some photos couldn't be removed from this device. Please try again.",
    );
  }
}

/** Best-effort cleanup used after the entry document is already updated. */
export async function deleteLocalPhotoFilesQuietly(
  localPaths: (string | null)[],
): Promise<void> {
  try {
    await deleteLocalPhotoFiles(localPaths);
  } catch (error) {
    console.warn("Could not clean up local journal photos", error);
  }
}

/** Deletes every local photo belonging to one entry. */
export async function deleteEntryPhotoFolder(
  uid: string,
  entryId: string,
): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  try {
    const directory = entryDirectory(uid, entryId);

    if (directory.exists) {
      directory.delete();
    }
  } catch {
    throw new PhotoStorageError(
      "delete",
      "That entry's photos couldn't be removed from this device.",
    );
  }
}

export async function deleteEntryPhotoFolderQuietly(
  uid: string,
  entryId: string,
): Promise<void> {
  try {
    await deleteEntryPhotoFolder(uid, entryId);
  } catch (error) {
    console.warn("Could not remove an entry's local photos", error);
  }
}

/**
 * Deletes the whole local journal photo tree for one account. Used by account
 * deletion and safe to retry because it deletes the folder rather than trusting
 * Firestore documents that may already be gone.
 */
export async function deleteAllLocalPhotos(uid: string): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  try {
    const directory = userDirectory(uid);

    if (directory.exists) {
      directory.delete();
    }
  } catch {
    throw new PhotoStorageError(
      "delete",
      "Your photos couldn't be removed from this device. Please try again.",
    );
  }
}
