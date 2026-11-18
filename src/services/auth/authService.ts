import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type UserCredential,
} from "firebase/auth";

import { ensureUserProfile } from "@/services/user/profileService";

import { requireAuth } from "./authInstance";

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

export async function signOutUser(): Promise<void> {
  await signOut(requireAuth());
}
