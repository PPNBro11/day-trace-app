import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

import type { DraftPhoto } from "../types/journal";
import { createId } from "../utils/id";

/** The most photos a single entry can hold. */
export const MAX_PHOTOS_PER_ENTRY = 10;

const PHOTO_ROOT = "journal-photos";
const DRAFT_FOLDER = "drafts";
const PICK_QUALITY = 0.9;

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/heic": ".heic",
  "image/heif": ".heif",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const ALLOWED_EXTENSIONS = new Set(Object.values(MIME_EXTENSIONS));

export type PhotoAttachmentErrorCode =
  | "permission"
  | "picker"
  | "copy"
  | "storage";

export class PhotoAttachmentError extends Error {
  readonly code: PhotoAttachmentErrorCode;
  readonly canAskAgain: boolean;

  constructor(
    code: PhotoAttachmentErrorCode,
    message: string,
    canAskAgain = false,
  ) {
    super(message);
    this.name = "PhotoAttachmentError";
    this.code = code;
    this.canAskAgain = canAskAgain;
  }
}

function photoRoot(): Directory {
  return new Directory(Paths.document, PHOTO_ROOT);
}

function draftDirectory(draftSessionId: string): Directory {
  return new Directory(Paths.document, PHOTO_ROOT, DRAFT_FOLDER, draftSessionId);
}

function entryDirectory(entryId: string): Directory {
  return new Directory(Paths.document, PHOTO_ROOT, entryId);
}

function safeIndividualExtension(asset: ImagePicker.ImagePickerAsset): string {
  const fileName = asset.fileName?.toLowerCase() ?? "";
  const match = fileName.match(/(\.[a-z0-9]+)$/);

  if (match && ALLOWED_EXTENSIONS.has(match[1])) {
    return match[1];
  }

  const mimeType = asset.mimeType?.toLowerCase();

  if (mimeType && MIME_EXTENSIONS[mimeType]) {
    return MIME_EXTENSIONS[mimeType];
  }

  return ".jpg";
}

async function ensureMediaLibraryAccess(): Promise<void> {
  // Modern iOS and Android use the system photo picker, which is itself the
  // permission boundary. Only older platforms need broad library access.
  const needsBroadAccess =
    (Platform.OS === "ios" && Number.parseInt(String(Platform.Version), 10) < 14) ||
    (Platform.OS === "android" && Number(Platform.Version) < 33);

  if (!needsBroadAccess) {
    return;
  }

  const current = await ImagePicker.getMediaLibraryPermissionsAsync();

  if (current.granted) {
    return;
  }

  const requested = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!requested.granted) {
    throw new PhotoAttachmentError(
      "permission",
      "Photo access is needed to attach a photo.",
      requested.canAskAgain,
    );
  }
}

/**
 * Opens the system photo picker, copies the chosen photos into the app's
 * permanent drafts folder and returns them. The caller owns the returned
 * draft session and must either save it or discard it.
 */
export async function pickPhotosFromLibrary(
  remainingSlots: number,
  existingDraftSessionId?: string,
): Promise<{ draftSessionId: string | null; photos: DraftPhoto[] }> {
  if (remainingSlots <= 0) {
    return { draftSessionId: null, photos: [] };
  }

  let result: ImagePicker.ImagePickerResult;

  try {
    await ensureMediaLibraryAccess();

    result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: remainingSlots > 1,
      selectionLimit: remainingSlots,
      quality: PICK_QUALITY,
      exif: false,
    });
  } catch (error) {
    if (error instanceof PhotoAttachmentError) {
      throw error;
    }

    throw new PhotoAttachmentError(
      "picker",
      "The photo library could not be opened.",
      false,
    );
  }

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return { draftSessionId: null, photos: [] };
  }

  const draftSessionId = existingDraftSessionId ?? createId();
  const drafts = draftDirectory(draftSessionId);
  const photos: DraftPhoto[] = [];
  const copiedFiles: File[] = [];

  try {
    drafts.create({ intermediates: true, idempotent: true });

    for (const asset of result.assets.slice(0, remainingSlots)) {
      const id = createId();
      const fileName = `${id}${safeIndividualExtension(asset)}`;
      const destination = new File(drafts, fileName);

      await new File(asset.uri).copy(destination);
      copiedFiles.push(destination);

      photos.push({
        id,
        draftSessionId,
        relativePath: `${PHOTO_ROOT}/${DRAFT_FOLDER}/${draftSessionId}/${fileName}`,
        localUri: destination.uri,
      });
    }
  } catch {
    // Keep photos picked earlier in this session; only the files from this
    // failed attempt are removed so the editor's thumbnails stay valid.
    for (const file of copiedFiles) {
      try {
        if (file.exists) {
          file.delete();
        }
      } catch (error) {
        console.warn("Could not delete a partially copied photo", error);
      }
    }

    if (existingDraftSessionId) {
      throw new PhotoAttachmentError(
        "copy",
        "That photo could not be saved to this device.",
        false,
      );
    }

    discardDraftSession(draftSessionId);

    throw new PhotoAttachmentError(
      "copy",
      "That photo could not be saved to this device.",
      false,
    );
  }

  return { draftSessionId, photos };
}

/** Best-effort removal of a draft session and every photo inside it. */
export function discardDraftSession(draftSessionId: string): void {
  try {
    const drafts = draftDirectory(draftSessionId);

    if (drafts.exists) {
      drafts.delete();
    }
  } catch (error) {
    console.warn("Could not discard draft photos", error);
  }
}

/** Removes one freshly picked photo that the user deleted before saving. */
export function deleteDraftPhoto(photo: DraftPhoto): void {
  try {
    const file = new File(photo.localUri);

    if (file.exists) {
      file.delete();
    }
  } catch (error) {
    console.warn("Could not delete a draft photo", error);
  }
}

export interface StoredAttachmentInput {
  id: string;
  relativePath: string;
  createdAt: string;
}

/**
 * Copies draft photos into `journal-photos/{entryId}`. Returns the metadata
 * rows to insert. If any copy fails the copies already made are removed so the
 * draft session is still intact for a retry.
 */
export async function copyDraftsToEntry(
  draftSessionId: string,
  entryId: string,
  photos: DraftPhoto[],
): Promise<StoredAttachmentInput[]> {
  const destinationDirectory = entryDirectory(entryId);
  const stored: StoredAttachmentInput[] = [];

  try {
    destinationDirectory.create({ intermediates: true, idempotent: true });

    for (const photo of photos) {
      if (photo.draftSessionId !== draftSessionId) {
        throw new PhotoAttachmentError(
          "copy",
          "A photo draft belongs to another session.",
        );
      }

      const source = new File(photo.localUri);

      if (!source.exists) {
        throw new PhotoAttachmentError(
          "copy",
          "A selected photo is no longer available.",
        );
      }

      const destination = new File(destinationDirectory, source.name);
      await source.copy(destination);

      stored.push({
        id: photo.id,
        relativePath: `${PHOTO_ROOT}/${entryId}/${source.name}`,
        createdAt: new Date().toISOString(),
      });
    }
  } catch (error) {
    for (const photo of stored) {
      deletePhotoFile(photo.relativePath);
    }

    if (error instanceof PhotoAttachmentError) {
      throw error;
    }

    throw new PhotoAttachmentError(
      "copy",
      "That photo could not be saved to this device.",
    );
  }

  return stored;
}

/** Resolves a stored relative path into an absolute URI for the UI. */
export function resolvePhotoUri(storedPath: string): string {
  if (
    storedPath.startsWith("file://") ||
    storedPath.startsWith("content://") ||
    storedPath.startsWith("/")
  ) {
    return storedPath;
  }

  const parts = storedPath.split("/").filter(Boolean);

  return new File(Paths.document, ...parts).uri;
}

/** Best-effort removal of a saved photo. Safe to call after the row is gone. */
export function deletePhotoFile(relativePath: string): void {
  try {
    const file = new File(resolvePhotoUri(relativePath));

    if (file.exists) {
      file.delete();
    }
  } catch (error) {
    console.warn("Could not delete a photo file", error);
  }
}

/** Best-effort removal of every photo belonging to an entry. */
export function deleteEntryPhotoFolder(entryId: string): void {
  try {
    const directory = entryDirectory(entryId);

    if (directory.exists) {
      directory.delete();
    }
  } catch (error) {
    console.warn("Could not delete an entry's photo folder", error);
  }
}

/**
 * Removes draft leftovers from interrupted editors and photo files that no
 * longer have a database reference. Runs once at startup, before any editor
 * can hold unsaved photos.
 */
export function cleanupAttachmentStorage(
  entryIds: ReadonlySet<string>,
  referencedPaths: ReadonlySet<string>,
): void {
  try {
    const drafts = new Directory(Paths.document, PHOTO_ROOT, DRAFT_FOLDER);

    if (drafts.exists) {
      drafts.delete();
    }
  } catch (error) {
    console.warn("Could not clear the photo drafts folder", error);
  }

  let root: Directory;

  try {
    root = photoRoot();

    if (!root.exists) {
      return;
    }
  } catch (error) {
    console.warn("Could not inspect photo storage", error);
    return;
  }

  let items: (File | Directory)[];

  try {
    items = root.list();
  } catch (error) {
    console.warn("Could not list photo storage", error);
    return;
  }

  for (const item of items) {
    if (!(item instanceof Directory) || item.name === DRAFT_FOLDER) {
      continue;
    }

    if (!entryIds.has(item.name)) {
      try {
        item.delete();
      } catch (error) {
        console.warn("Could not delete an orphaned photo folder", error);
      }
      continue;
    }

    let files: (File | Directory)[];

    try {
      files = item.list();
    } catch {
      continue;
    }

    for (const file of files) {
      if (!(file instanceof File)) {
        continue;
      }

      const relativePath = `${PHOTO_ROOT}/${item.name}/${file.name}`;

      if (!referencedPaths.has(relativePath)) {
        try {
          file.delete();
        } catch (error) {
          console.warn("Could not delete an unreferenced photo", error);
        }
      }
    }
  }
}
