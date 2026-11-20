/**
 * Pure helpers for the app's device-local journal photo tree.
 *
 * Layout:
 *   <document directory>/journal-photos/users/{uid}/journal/{entryId}/{photoId}.jpg
 *
 * The helpers live in their own module so the path rules can be tested without
 * loading native Expo modules.
 */
export const PHOTO_ROOT = "journal-photos";

const SAFE_SEGMENT = /^[A-Za-z0-9_-]+$/;
const SAFE_FILE_NAME = /^[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp)$/i;

export function isSafePathSegment(value: string): boolean {
  return SAFE_SEGMENT.test(value);
}

export function photoEntryPrefix(uid: string, entryId: string): string {
  return `${PHOTO_ROOT}/users/${uid}/journal/${entryId}/`;
}

export function photoRelativePath(
  uid: string,
  entryId: string,
  photoId: string,
): string {
  if (
    !isSafePathSegment(uid) ||
    !isSafePathSegment(entryId) ||
    !isSafePathSegment(photoId)
  ) {
    throw new Error("Invalid journal photo path segment.");
  }

  return `${photoEntryPrefix(uid, entryId)}${photoId}.jpg`;
}

/** True only for a path inside this user's and this entry's photo folder. */
export function isPhotoPathForEntry(
  localPath: string,
  uid: string,
  entryId: string,
): boolean {
  if (!isSafePathSegment(uid) || !isSafePathSegment(entryId)) {
    return false;
  }

  const prefix = photoEntryPrefix(uid, entryId);

  if (!localPath.startsWith(prefix)) {
    return false;
  }

  return SAFE_FILE_NAME.test(localPath.slice(prefix.length));
}

/** True for any photo inside the user's own journal folder. */
export function isPhotoPathForUser(
  localPath: string,
  uid: string,
): boolean {
  if (!isSafePathSegment(uid)) {
    return false;
  }

  const prefix = `${PHOTO_ROOT}/users/${uid}/journal/`;

  if (!localPath.startsWith(prefix)) {
    return false;
  }

  return localPath
    .slice(prefix.length)
    .split("/")
    .every((segment) => segment.length > 0 && segment !== "." && segment !== "..");
}
