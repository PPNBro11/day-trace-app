import { AuthNotConfiguredError, NotSignedInError } from "@/services/auth/authInstance";
import { OfflineError } from "@/services/network/connectivity";

import { FirestoreNotConfiguredError } from "./collections";

/**
 * Maps Firestore error codes to messages people can act on. Raw SDK messages
 * are never shown: they are platform-specific and often expose implementation
 * details.
 */
const MESSAGES: Record<string, string> = {
  unavailable:
    "You appear to be offline. Connect to the internet and try again.",
  "deadline-exceeded":
    "The connection took too long. Check your internet and try again.",
  "network-request-failed":
    "You appear to be offline. Connect to the internet and try again.",
  unauthenticated: "Your session has expired. Please sign in again.",
  "permission-denied":
    "DayTrace couldn't access that data for this account. Please sign out and sign in again.",
  "not-found": "This moment no longer exists.",
  "failed-precondition":
    "DayTrace needs a moment longer to prepare your data. Please try again.",
  "resource-exhausted":
    "Too many requests right now. Please wait a moment and try again.",
  "cancelled": "The request was cancelled. Please try again.",
  "invalid-argument": "Something in that request wasn't valid. Please try again.",
};

function getErrorCode(error: unknown): string | null {
  if (typeof error !== "object" || error === null) {
    return null;
  }

  const code = (error as { code?: unknown }).code;

  return typeof code === "string" ? code : null;
}

export function describeFirestoreError(
  error: unknown,
  fallback = "We couldn't reach your journal. Please try again.",
): string {
  if (error instanceof FirestoreNotConfiguredError) {
    return "Your journal isn't connected because Firebase isn't configured. Add your Firebase values to the .env file and restart the app.";
  }

  if (error instanceof AuthNotConfiguredError) {
    return "Sign-in isn't available because Firebase isn't configured.";
  }

  if (error instanceof NotSignedInError) {
    return "Please sign in to continue.";
  }

  if (error instanceof OfflineError) {
    return "You're offline. Connect to the internet and try again.";
  }

  const code = getErrorCode(error);

  if (code && MESSAGES[code]) {
    return MESSAGES[code];
  }

  return fallback;
}
