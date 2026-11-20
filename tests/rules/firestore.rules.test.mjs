/**
 * Firestore security rule tests.
 *
 * Run with the emulator:
 *   npm run test:rules
 *
 * Every case models a real client request: the two accounts below are separate
 * authenticated contexts, exactly like two people signed in on two devices.
 */
import { readFile } from "node:fs/promises";
import { after, before, beforeEach, describe, it } from "node:test";

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from "firebase/firestore";

const ALICE = "alice-uid";
const BOB = "bob-uid";

const rules = await readFile(
  new URL("../../firestore.rules", import.meta.url),
  "utf8",
);

let testEnv;

function entry(overrides = {}) {
  return {
    title: "A quiet morning",
    content: "Coffee by the window.",
    entryDate: "2026-11-19",
    category: "rest",
    mood: "happy",
    promptId: null,
    photos: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

function entryPath(uid, entryId = "entry-1") {
  return doc(testEnv.authenticatedContext(uid).firestore(), "users", uid, "entries", entryId);
}

function anonymousEntryPath(uid, entryId = "entry-1") {
  return doc(testEnv.unauthenticatedContext().firestore(), "users", uid, "entries", entryId);
}

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "demo-daytrace-rules",
    firestore: { rules },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

after(async () => {
  await testEnv.cleanup();
});

describe("journal entries", () => {
  it("lets an owner create and read their own entry", async () => {
    await assertSucceeds(setDoc(entryPath(ALICE), entry()));
    await assertSucceeds(getDoc(entryPath(ALICE)));
  });

  it("hides one account's entries from another account", async () => {
    await assertSucceeds(setDoc(entryPath(ALICE), entry()));

    const bobView = doc(
      testEnv.authenticatedContext(BOB).firestore(),
      "users",
      ALICE,
      "entries",
      "entry-1",
    );

    await assertFails(getDoc(bobView));
  });

  it("stops another account from writing into an owner's collection", async () => {
    const bobWrite = doc(
      testEnv.authenticatedContext(BOB).firestore(),
      "users",
      ALICE,
      "entries",
      "entry-1",
    );

    await assertFails(setDoc(bobWrite, entry()));
  });

  it("rejects unauthenticated access", async () => {
    await assertFails(getDoc(anonymousEntryPath(ALICE)));
    await assertFails(setDoc(anonymousEntryPath(ALICE), entry()));
  });

  it("rejects malformed entries", async () => {
    await assertFails(setDoc(entryPath(ALICE, "bad-mood"), entry({ mood: "furious" })));
    await assertFails(setDoc(entryPath(ALICE, "bad-category"), entry({ category: "unknown" })));
    await assertFails(setDoc(entryPath(ALICE, "too-many"), entry({
      photos: Array.from({ length: 11 }, (_, index) => ({
        id: `p${index}`,
        storagePath: `users/${ALICE}/journal/entry/too-many/p${index}.jpg`,
        url: "https://example.test/photo.jpg",
        createdAt: new Date().toISOString(),
      })),
    })));
  });

  it("keeps the last-write-wins timestamp rule", async () => {
    const earlier = Timestamp.fromMillis(Date.now() - 60_000);
    const later = Timestamp.fromMillis(Date.now());
    const createdAt = Timestamp.fromMillis(Date.now() - 120_000);

    await assertSucceeds(
      setDoc(
        entryPath(ALICE),
        entry({ createdAt, updatedAt: earlier }),
      ),
    );

    // A newer edit is accepted.
    await assertSucceeds(
      updateDoc(
        entryPath(ALICE),
        { content: "Updated words.", createdAt, updatedAt: later },
      ),
    );

    // A stale edit is rejected, so it cannot overwrite the newer version.
    await assertFails(
      updateDoc(
        entryPath(ALICE),
        {
          content: "Stale words.",
          createdAt,
          updatedAt: Timestamp.fromMillis(earlier.toMillis() - 1),
        },
      ),
    );
  });

  it("does not allow an edit to move the creation timestamp", async () => {
    const createdAt = Timestamp.fromMillis(Date.now() - 120_000);

    await assertSucceeds(
      setDoc(entryPath(ALICE), entry({ createdAt, updatedAt: createdAt })),
    );

    await assertFails(
      updateDoc(entryPath(ALICE), {
        createdAt: Timestamp.fromMillis(createdAt.toMillis() + 5_000),
        updatedAt: serverTimestamp(),
      }),
    );
  });

  it("lets an owner delete their own entry but not someone else's", async () => {
    await assertSucceeds(setDoc(entryPath(ALICE), entry()));

    await assertFails(
      deleteDoc(
        doc(
          testEnv.authenticatedContext(BOB).firestore(),
          "users",
          ALICE,
          "entries",
          "entry-1",
        ),
      ),
    );

    await assertSucceeds(deleteDoc(entryPath(ALICE)));
  });
});

describe("profile and preferences", () => {
  function profileDoc(uid, actor = uid) {
    return doc(
      testEnv.authenticatedContext(actor).firestore(),
      "users",
      uid,
    );
  }

  function settingsDoc(uid, actor = uid) {
    return doc(
      testEnv.authenticatedContext(actor).firestore(),
      "users",
      uid,
      "settings",
      "preferences",
    );
  }

  it("keeps the profile private to its owner", async () => {
    await assertSucceeds(
      setDoc(profileDoc(ALICE), {
        email: "alice@example.com",
        displayName: "Alice",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );

    await assertFails(getDoc(profileDoc(ALICE, BOB)));
    await assertFails(
      setDoc(profileDoc(ALICE, BOB), { displayName: "Not Alice" }),
    );
  });

  it("stores the theme only for the owner", async () => {
    await assertSucceeds(
      setDoc(settingsDoc(ALICE), {
        theme: "dark",
        updatedAt: serverTimestamp(),
      }),
    );

    await assertFails(getDoc(settingsDoc(ALICE, BOB)));
    await assertFails(
      setDoc(settingsDoc(ALICE, BOB), {
        theme: "light",
        updatedAt: serverTimestamp(),
      }),
    );
    await assertFails(
      setDoc(settingsDoc(ALICE), {
        theme: "midnight",
        updatedAt: serverTimestamp(),
      }),
    );
  });

  it("does not expose a global entries collection", async () => {
    const globalEntries = doc(
      testEnv.authenticatedContext(ALICE).firestore(),
      "entries",
      "entry-1",
    );

    await assertFails(setDoc(globalEntries, entry()));
  });
});
