import assert from "node:assert/strict";
import test from "node:test";

import {
  isPhotoPathForEntry,
  isPhotoPathForUser,
  isSafePathSegment,
  photoRelativePath,
} from "./photoPaths.ts";

const UID = "uid-123";
const ENTRY_ID = "entry-456";
const PHOTO_ID = "photo-789";
const PATH = "journal-photos/users/uid-123/journal/entry-456/photo-789.jpg";

test("builds a path inside the user's entry folder", () => {
  assert.equal(photoRelativePath(UID, ENTRY_ID, PHOTO_ID), PATH);
});

test("rejects unsafe path segments", () => {
  assert.equal(isSafePathSegment("uid-123"), true);
  assert.equal(isSafePathSegment(""), false);
  assert.equal(isSafePathSegment(".."), false);
  assert.equal(isSafePathSegment("a/b"), false);
  assert.equal(isSafePathSegment("a b"), false);

  assert.throws(() => photoRelativePath("..", ENTRY_ID, PHOTO_ID));
  assert.throws(() => photoRelativePath(UID, "a/b", PHOTO_ID));
  assert.throws(() => photoRelativePath(UID, ENTRY_ID, ".."));
});

test("accepts only the owner's entry photo", () => {
  assert.equal(isPhotoPathForEntry(PATH, UID, ENTRY_ID), true);
  assert.equal(isPhotoPathForEntry(PATH, "other-uid", ENTRY_ID), false);
  assert.equal(isPhotoPathForEntry(PATH, UID, "other-entry"), false);
  assert.equal(
    isPhotoPathForEntry(
      "journal-photos/users/uid-123/journal/entry-456/../../secret.jpg",
      UID,
      ENTRY_ID,
    ),
    false,
  );
  assert.equal(
    isPhotoPathForEntry(
      "journal-photos/users/uid-123/journal/entry-456/",
      UID,
      ENTRY_ID,
    ),
    false,
  );
  assert.equal(
    isPhotoPathForEntry(
      "journal-photos/users/uid-123/journal/entry-456/photo.exe",
      UID,
      ENTRY_ID,
    ),
    false,
  );
});

test("accepts any photo inside the owner's journal folder", () => {
  assert.equal(isPhotoPathForUser(PATH, UID), true);
  assert.equal(isPhotoPathForUser(PATH, "other-uid"), false);
  assert.equal(
    isPhotoPathForUser(
      "journal-photos/users/uid-123/journal/entry-456/../../secret.jpg",
      UID,
    ),
    false,
  );
});
