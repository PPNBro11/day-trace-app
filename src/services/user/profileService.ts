import type { User } from "firebase/auth";
import { deleteDoc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

import { firestore } from "@/lib/firebase";

import { assertCurrentUser } from "@/services/auth/authInstance";
import { profileDocument, requireFirestore } from "@/services/firestore/collections";

export type UserProfileInput = {
  firstName?: string;
  lastName?: string;
};

/**
 * Creates or refreshes the user's Firestore profile document.
 *
 * This is best-effort on purpose: a missing Firestore database, an
 * un-deployed rule or an offline device must never block access to the app.
 * Journal data is the source of truth for entries; this document only keeps
 * account details in sync.
 */
export async function ensureUserProfile(
  user: User,
  input: UserProfileInput = {},
): Promise<void> {
  if (!firestore) {
    return;
  }

  try {
    const profileRef = profileDocument(user.uid);
    const snapshot = await getDoc(profileRef);
    const fallbackName = [input.firstName, input.lastName]
      .map((part) => part?.trim())
      .filter(Boolean)
      .join(" ");

    const baseProfile = {
      email: user.email ?? null,
      displayName: user.displayName?.trim() || fallbackName || null,
      photoURL: user.photoURL ?? null,
      updatedAt: serverTimestamp(),
    };

    if (!snapshot.exists()) {
      await setDoc(profileRef, {
        ...baseProfile,
        firstName: input.firstName?.trim() || null,
        lastName: input.lastName?.trim() || null,
        createdAt: serverTimestamp(),
      });
      return;
    }

    const existing = snapshot.data();
    await setDoc(
      profileRef,
      {
        ...baseProfile,
        firstName: input.firstName?.trim() || existing.firstName || null,
        lastName: input.lastName?.trim() || existing.lastName || null,
      },
      { merge: true },
    );
  } catch (error) {
    console.warn("Could not sync the user profile", error);
  }
}

/** Removes the profile document during account deletion. */
export async function deleteUserProfile(uid: string): Promise<void> {
  assertCurrentUser(uid);
  requireFirestore();
  await deleteDoc(profileDocument(uid));
}
