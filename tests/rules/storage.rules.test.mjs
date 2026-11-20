/**
 * Firebase Storage security rule tests.
 *
 * Run with the emulator:
 *   npm run test:rules
 */
import { readFile } from "node:fs/promises";
import { after, before, beforeEach, describe, it } from "node:test";

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";

const ALICE = "alice-uid";
const BOB = "bob-uid";
const PHOTO_PATH = `users/${ALICE}/journal/entry-1/photo-1.jpg`;
const IMAGE = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);

const rules = await readFile(
  new URL("../../storage.rules", import.meta.url),
  "utf8",
);

let testEnv;

function fileRef(uid, path = PHOTO_PATH) {
  return testEnv.authenticatedContext(uid).storage().ref(path);
}

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "demo-daytrace-rules",
    storage: { rules },
  });
});

beforeEach(async () => {
  await testEnv.clearStorage();
});

after(async () => {
  await testEnv.cleanup();
});

describe("journal photos", () => {
  it("lets an owner upload, read, list and delete a photo", async () => {
    await assertSucceeds(
      fileRef(ALICE).put(IMAGE, { contentType: "image/jpeg" }),
    );

    await assertSucceeds(fileRef(ALICE).getDownloadURL());
    await assertSucceeds(fileRef(ALICE, `users/${ALICE}/journal`).listAll());
    await assertSucceeds(fileRef(ALICE).delete());
  });

  it("stops another account from reading, listing or deleting the photo", async () => {
    await assertSucceeds(
      fileRef(ALICE).put(IMAGE, { contentType: "image/jpeg" }),
    );

    await assertFails(fileRef(BOB).getDownloadURL());
    await assertFails(fileRef(BOB, `users/${ALICE}/journal`).listAll());
    await assertFails(fileRef(BOB).delete());
  });

  it("stops another account from uploading into the owner's folder", async () => {
    await assertFails(
      fileRef(BOB).put(IMAGE, { contentType: "image/jpeg" }),
    );
    // Bob can still upload into his own folder.
    await assertSucceeds(
      fileRef(BOB, "users/bob-uid/journal/entry-1/photo-1.jpg").put(IMAGE, {
        contentType: "image/jpeg",
      }),
    );
  });

  it("rejects unauthenticated reads and writes", async () => {
    const anonymous = testEnv.unauthenticatedContext().storage().ref(PHOTO_PATH);

    await assertFails(anonymous.put(IMAGE, { contentType: "image/jpeg" }));
    await assertFails(anonymous.getDownloadURL());
  });

  it("rejects non-image files", async () => {
    await assertFails(
      fileRef(ALICE).put(new TextEncoder().encode("not an image"), {
        contentType: "text/plain",
      }),
    );
  });

  it("rejects files larger than 5 MB", async () => {
    const oversized = new Uint8Array(5 * 1024 * 1024 + 1);

    await assertFails(
      fileRef(ALICE, `users/${ALICE}/journal/entry-1/huge.jpg`).put(oversized, {
        contentType: "image/jpeg",
      }),
    );
  });

  it("keeps every other bucket path closed", async () => {
    await assertFails(
      fileRef(ALICE, "public/anything.jpg").put(IMAGE, {
        contentType: "image/jpeg",
      }),
    );
  });
});
