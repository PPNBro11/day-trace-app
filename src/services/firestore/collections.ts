import {
  collection,
  doc,
  type CollectionReference,
  type DocumentReference,
  type Firestore,
} from "firebase/firestore";

import { firestore } from "@/lib/firebase";

/**
 * Thrown when Firestore has not been configured. Screens show a setup message
 * instead of a raw SDK error.
 */
export class FirestoreNotConfiguredError extends Error {
  constructor() {
    super("Cloud Firestore is not configured.");
    this.name = "FirestoreNotConfiguredError";
  }
}

export function requireFirestore(): Firestore {
  if (!firestore) {
    throw new FirestoreNotConfiguredError();
  }

  return firestore;
}

/**
 * Every path is built from the authenticated UID. There is deliberately no
 * helper that accepts a missing UID or builds a global collection.
 */
export function entriesCollection(
  uid: string,
): CollectionReference {
  return collection(requireFirestore(), "users", uid, "entries");
}

export function entryDocument(
  uid: string,
  entryId: string,
): DocumentReference {
  return doc(requireFirestore(), "users", uid, "entries", entryId);
}

/** A new entry document with a stable, Firestore-generated ID. */
export function newEntryDocument(uid: string): DocumentReference {
  return doc(entriesCollection(uid));
}

export function settingsDocument(uid: string): DocumentReference {
  return doc(requireFirestore(), "users", uid, "settings", "preferences");
}

export function profileDocument(uid: string): DocumentReference {
  return doc(requireFirestore(), "users", uid);
}
