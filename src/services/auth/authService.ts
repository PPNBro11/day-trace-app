import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type UserCredential,
} from "firebase/auth";
import { Image } from "expo-image";

import { discardAllDraftSessions } from "@/services/attachmentService";
import { deleteAllEntries } from "@/services/journalService";
import {
  clearCachedThemePreference,
  deleteUserSettings,
} from "@/services/settingsService";
import { deleteAllLocalPhotos } from "@/services/storage/photoService";
import { deleteUserProfile, ensureUserProfile } from "@/services/user/profileService";

import { requireAuth, requireCurrentUid } from "./authInstance";

export type EmailSignUpInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<UserCredential> {
  return signInWithEmailAndPassword(
    requireAuth(),
    normaliseEmail(email),
    password,
  );
}

export async function signUpWithEmail({
  firstName,
  lastName,
  email,
  password,
}: EmailSignUpInput): Promise<UserCredential> {
  const auth = requireAuth();
  const credential = await createUserWithEmailAndPassword(
    auth,
    normaliseEmail(email),
    password,
  );

  const displayName = [firstName.trim(), lastName.trim()]
    .filter(Boolean)
    .join(" ");

  try {
    await updateProfile(credential.user, { displayName });
  } catch (error) {
    // The account already exists; a missing display name is not worth
    // discarding the successful registration.
    console.warn("Could not save the display name", error);
  }

  void ensureUserProfile(credential.user, { firstName, lastName });

  return credential;
}

/**
 * Sends Firebase's password reset email. Unknown addresses resolve normally so
 * the screen can show the same "check your inbox" state and the app does not
 * reveal which emails have accounts.
 */
export async function sendPasswordReset(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(requireAuth(), normaliseEmail(email));
  } catch (error) {
    const code =
      typeof error === "object" && error !== null
        ? (error as { code?: unknown }).code
        : null;

    if (code === "auth/user-not-found") {
      return;
    }

    throw error;
  }
}

async function clearLocalCaches(uid: string): Promise<void> {
  await clearCachedThemePreference(uid).catch(() => {});

  // Unsaved photos from the previous account must never appear for the next
  // person who signs in on this device.
  discardAllDraftSessions();

  try {
    await Promise.all([Image.clearMemoryCache(), Image.clearDiskCache()]);
  } catch (error) {
    console.warn("Could not clear cached journal photos", error);
  }
}

export async function signOutUser(): Promise<void> {
  const auth = requireAuth();
  const uid = auth.currentUser?.uid ?? null;

  await signOut(auth);

  if (uid) {
    await clearLocalCaches(uid);
  }
}

/**
 * Permanently deletes the signed-in account and every piece of data that
 * belongs to it.
 *
 * The password is used to satisfy Firebase's recent-login requirement before
 * anything is destroyed. Deletion order is deliberate: Firestore documents,
 * local photos, then the Authentication account. If a step fails the account
 * remains and the whole operation can be retried safely.
 */
export async function deleteAccountAndData(password: string): Promise<void> {
  const auth = requireAuth();
  const user = auth.currentUser;
  const uid = requireCurrentUid();

  if (!user || !user.email) {
    throw new Error("This account has no email address to confirm.");
  }

  await reauthenticateWithCredential(
    user,
    EmailAuthProvider.credential(user.email, password),
  );

  await deleteAllEntries(uid);
  await deleteUserSettings(uid);
  await deleteUserProfile(uid);

  // Local photos are removed last, after Firestore no longer references them,
  // so a failure here leaves a retryable account rather than entries pointing
  // at files that no longer exist.
  await deleteAllLocalPhotos(uid);
  await clearLocalCaches(uid);

  await deleteUser(user);
}
