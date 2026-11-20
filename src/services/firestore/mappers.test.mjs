import assert from "node:assert/strict";
import test from "node:test";

import {
  mapEntryDocument,
  mapPhotoDocument,
  timestampToIso,
  toPhotoAttachmentDocument,
} from "./mappers.ts";
import { todayKey } from "../../utils/date.ts";

const createdAt = new Date("2026-11-19T08:30:00.000Z");
const updatedAt = new Date("2026-11-19T09:45:00.000Z");
const photoCreatedAt = new Date("2026-11-19T08:31:00.000Z");
const UID = "uid";
const ENTRY_ID = "entry-1";
const LOCAL_PATH = `journal-photos/users/${UID}/journal/${ENTRY_ID}/photo-1.jpg`;

function timestamp(date) {
  return { toDate: () => date };
}

test("maps a complete journal document with a local photo", () => {
  const entry = mapEntryDocument(
    ENTRY_ID,
    {
      title: "A quiet morning",
      content: "Coffee by the window.",
      entryDate: "2026-11-19",
      category: "rest",
      mood: "happy",
      promptId: "prompt-1",
      photos: [
        {
          id: "photo-1",
          localPath: LOCAL_PATH,
          createdAt: timestamp(photoCreatedAt),
        },
      ],
      createdAt: timestamp(createdAt),
      updatedAt: timestamp(updatedAt),
    },
    UID,
  );

  assert.equal(entry.id, ENTRY_ID);
  assert.equal(entry.title, "A quiet morning");
  assert.equal(entry.content, "Coffee by the window.");
  assert.equal(entry.entryDate, "2026-11-19");
  assert.equal(entry.category, "rest");
  assert.equal(entry.mood, "happy");
  assert.equal(entry.promptId, "prompt-1");
  assert.equal(entry.createdAt, createdAt.toISOString());
  assert.equal(entry.updatedAt, updatedAt.toISOString());
  assert.equal(entry.attachments.length, 1);
  assert.equal(entry.attachments[0].localPath, LOCAL_PATH);
  assert.equal(entry.attachments[0].remoteUrl, null);
});

test("legacy cloud photos stay readable through their remote URL", () => {
  const entry = mapEntryDocument(
    ENTRY_ID,
    {
      title: "Old entry",
      content: "",
      entryDate: "2026-11-19",
      category: "other",
      photos: [
        {
          id: "photo-1",
          storagePath: `users/${UID}/journal/${ENTRY_ID}/photo-1.jpg`,
          url: "https://example.test/photo-1.jpg",
          createdAt: timestamp(photoCreatedAt),
        },
      ],
      createdAt: timestamp(createdAt),
      updatedAt: timestamp(updatedAt),
    },
    UID,
  );

  assert.equal(entry.attachments.length, 1);
  assert.equal(entry.attachments[0].localPath, null);
  assert.equal(
    entry.attachments[0].remoteUrl,
    "https://example.test/photo-1.jpg",
  );
});

test("unknown mood and category fall back without throwing", () => {
  const entry = mapEntryDocument(
    "entry-2",
    {
      title: "",
      content: "",
      entryDate: "2026-11-19",
      category: "not-a-category",
      mood: "furious",
      photos: [],
      createdAt: timestamp(createdAt),
      updatedAt: timestamp(updatedAt),
    },
    UID,
  );

  assert.equal(entry.category, "other");
  assert.equal(entry.mood, null);
  assert.equal(entry.promptId, null);
});

test("broken and cross-account photos are dropped instead of reaching the UI", () => {
  const entry = mapEntryDocument(
    "entry-3",
    {
      title: "Photos",
      content: "",
      entryDate: "2026-11-19",
      category: "other",
      photos: [
        {
          id: "ok",
          localPath: `journal-photos/users/${UID}/journal/entry-3/photo-1.jpg`,
        },
        { id: "missing-path" },
        { id: "other-user", localPath: "journal-photos/users/other/journal/entry-3/a.jpg" },
        { id: "wrong-entry", localPath: "journal-photos/users/uid/journal/other/a.jpg" },
        { id: "traversal", localPath: "journal-photos/users/uid/journal/entry-3/../../secret.jpg" },
        { id: "not-a-file", localPath: "journal-photos/users/uid/journal/entry-3/" },
        { url: "https://example.test/no-id.jpg" },
        "not-an-object",
      ],
      createdAt: timestamp(createdAt),
      updatedAt: timestamp(updatedAt),
    },
    UID,
  );

  assert.equal(entry.attachments.length, 1);
  assert.equal(entry.attachments[0].id, "ok");
});

test("a malformed entry date falls back to today rather than breaking date helpers", () => {
  const entry = mapEntryDocument(
    "entry-4",
    {
      title: "",
      content: "",
      entryDate: "19/11/2026",
      photos: [],
    },
    UID,
  );

  assert.equal(entry.entryDate, todayKey());
});

test("string timestamps are tolerated while server timestamps resolve", () => {
  assert.equal(
    timestampToIso("2026-11-19T08:30:00.000Z"),
    "2026-11-19T08:30:00.000Z",
  );
});

test("mapPhotoDocument requires an id and a usable local path or URL", () => {
  assert.equal(mapPhotoDocument({ id: "a" }, { uid: UID, entryId: ENTRY_ID }), null);
  assert.equal(
    mapPhotoDocument(
      { id: "a", localPath: "journal-photos/users/other/journal/entry-1/a.jpg" },
      { uid: UID, entryId: ENTRY_ID },
    ),
    null,
  );
  assert.notEqual(
    mapPhotoDocument(
      { id: "a", localPath: LOCAL_PATH },
      { uid: UID, entryId: ENTRY_ID },
    ),
    null,
  );
  assert.notEqual(
    mapPhotoDocument(
      { id: "a", url: "https://example.test/a.jpg" },
      { uid: UID, entryId: ENTRY_ID },
    ),
    null,
  );
});

test("toPhotoAttachmentDocument writes only the fields a photo needs", () => {
  assert.deepEqual(
    toPhotoAttachmentDocument({
      id: "a",
      localPath: LOCAL_PATH,
      remoteUrl: null,
      createdAt: photoCreatedAt.toISOString(),
    }),
    {
      id: "a",
      localPath: LOCAL_PATH,
      createdAt: photoCreatedAt.toISOString(),
    },
  );

  assert.deepEqual(
    toPhotoAttachmentDocument({
      id: "b",
      localPath: null,
      remoteUrl: "https://example.test/b.jpg",
      createdAt: photoCreatedAt.toISOString(),
    }),
    {
      id: "b",
      url: "https://example.test/b.jpg",
      createdAt: photoCreatedAt.toISOString(),
    },
  );
});
