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

export function requireAuth(): Auth {
  if (!auth) {
    throw new AuthNotConfiguredError();
  }

  return auth;
}
