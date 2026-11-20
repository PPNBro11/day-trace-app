import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

import { MAX_PHOTOS_PER_ENTRY } from "../constants/photos";
import type { DraftPhoto } from "../types/journal";
import { createId } from "../utils/id";
import { PHOTO_ROOT } from "./storage/photoPaths";

export { MAX_PHOTOS_PER_ENTRY };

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
  | "storage"
  | "unsupported";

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

function draftDirectory(): Directory {
  return new Directory(Paths.document, PHOTO_ROOT, DRAFT_FOLDER);
}

function draftSessionDirectory(draftSessionId: string): Directory {
  return new Directory(Paths.document, PHOTO_ROOT, DRAFT_FOLDER, draftSessionId);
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
 * Opens the system photo picker and copies the chosen photos into the app's
 * temporary drafts folder. Nothing is written to the entry's permanent folder
 * until the entry is saved, so an abandoned editor leaves no stored photos
 * behind.
 */
export async function pickPhotosFromLibrary(
  remainingSlots: number,
  existingDraftSessionId?: string,
): Promise<{ draftSessionId: string | null; photos: DraftPhoto[] }> {
  if (remainingSlots <= 0) {
    return { draftSessionId: null, photos: [] };
  }

  if (Platform.OS === "web") {
    throw new PhotoAttachmentError(
      "unsupported",
      "Photos can only be attached in the mobile app.",
      false,
    );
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
  const drafts = draftSessionDirectory(draftSessionId);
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

    if (!existingDraftSessionId) {
      discardDraftSession(draftSessionId);
    }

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
    const drafts = draftSessionDirectory(draftSessionId);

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

/**
 * Clears leftover drafts from an editor interrupted by a crash or force quit.
 * Runs at startup before any editor can hold unsaved photos. Stored journal
 * photos from older app versions are intentionally left on the device.
 */
export function discardAllDraftSessions(): void {
  try {
    const drafts = draftDirectory();

    if (drafts.exists) {
      drafts.delete();
    }
  } catch (error) {
    console.warn("Could not clear photo drafts", error);
  }
}
