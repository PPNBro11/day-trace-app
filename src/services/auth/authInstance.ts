import type { Auth } from "firebase/auth";

import { auth } from "@/lib/firebase";

/**
 * Thrown when the Firebase configuration is missing. Screens map this to a
 * clear setup message instead of showing a raw Firebase error.
 */
export class AuthNotConfiguredError extends Error {
  constructor() {
    super("Firebase Authentication is not configured.");
    this.name = "AuthNotConfiguredError";
  }
}

/** Thrown when a private operation runs without a signed-in user. */
export class NotSignedInError extends Error {
  constructor() {
    super("Sign in to continue.");
    this.name = "NotSignedInError";
  }
}

export function requireAuth(): Auth {
  if (!auth) {
    throw new AuthNotConfiguredError();
  }

  return auth;
}

/**
 * The UID private data operations must use. Reading it from the live Auth
 * instance (rather than trusting a screen value) keeps every operation inside
 * the signed-in user's own document tree.
 */
export function requireCurrentUid(): string {
  const uid = auth?.currentUser?.uid;

  if (!uid) {
    throw new NotSignedInError();
  }

  return uid;
}

/**
 * Guards state updates after an async request. If the account changed while
 * the request was in flight, the result must be discarded.
 */
export function isCurrentUser(uid: string): boolean {
  return auth?.currentUser?.uid === uid;
}

/**
 * Fails fast when a screen tries to operate on a UID that is no longer the
 * authenticated user. Firestore Rules remain the real boundary.
 */
export function assertCurrentUser(uid: string): void {
  if (!auth) {
    throw new AuthNotConfiguredError();
  }

  if (auth.currentUser?.uid !== uid) {
    throw new NotSignedInError();
  }
}
