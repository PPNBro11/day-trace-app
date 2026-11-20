import { AuthNotConfiguredError } from "./authInstance";

/**
 * Maps Firebase Authentication error codes to messages people can act on.
 * Raw Firebase messages are never shown in the UI: they are inconsistent
 * across platforms and often leak implementation details.
 */
const MESSAGES: Record<string, string> = {
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/missing-email": "Enter your email address to continue.",
  "auth/missing-password": "Enter your password to continue.",
  "auth/wrong-password": "The email or password is incorrect.",
  "auth/invalid-credential": "The email or password is incorrect.",
  "auth/invalid-login-credentials": "The email or password is incorrect.",
  "auth/user-not-found": "The email or password is incorrect.",
  "auth/user-disabled":
    "This account has been disabled. Please contact support if you need help.",
  "auth/email-already-in-use":
    "An account already exists with this email. Try signing in instead.",
  "auth/weak-password": "Choose a password with at least 8 characters.",
  "auth/too-many-requests":
    "Too many attempts. Please wait a moment and try again.",
  "auth/requires-recent-login":
    "Please confirm your password again to finish deleting your account.",
  "auth/user-token-expired":
    "Your session expired. Please sign in again and retry.",
  "auth/no-current-user": "Please sign in to continue.",
  "auth/network-request-failed":
    "You appear to be offline. Check your connection and try again.",
  "auth/operation-not-allowed":
    "Email sign-in isn't enabled yet. Enable it in the Firebase Console.",
  "auth/invalid-api-key":
    "Firebase rejected the API key. Check your Firebase configuration.",
  "auth/api-key-not-valid":
    "Firebase rejected the API key. Check your Firebase configuration.",
  "auth/configuration-not-found":
    "Firebase Authentication isn't fully set up for this project yet.",
  "auth/internal-error": "Something went wrong. Please try again.",
};

function getErrorCode(error: unknown): string | null {
  if (typeof error !== "object" || error === null) {
    return null;
  }

  const code = (error as { code?: unknown }).code;

  return typeof code === "string" ? code : null;
}

export function describeAuthError(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (error instanceof AuthNotConfiguredError) {
    return "Sign-in isn't available because Firebase isn't configured. Add your Firebase values to the .env file and restart the app.";
  }

  const code = getErrorCode(error);

  if (code && MESSAGES[code]) {
    return MESSAGES[code];
  }

  return fallback;
}
