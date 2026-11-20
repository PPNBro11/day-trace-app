import AsyncStorage from "@react-native-async-storage/async-storage";
import { deleteDoc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

import { assertCurrentUser } from "./auth/authInstance";
import { assertOnline } from "./network/connectivity";
import { settingsDocument } from "./firestore/collections";

export type ThemePreference = "system" | "light" | "dark";

const USER_THEME_PREFIX = "daytrace.theme.";

function userThemeKey(uid: string): string {
  return `${USER_THEME_PREFIX}${uid}`;
}

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

function parseTheme(value: string | null): ThemePreference | null {
  if (!value) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(value);

    return isThemePreference(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * A per-account local cache lets the correct theme apply immediately on the
 * next launch. Firestore remains the source of truth across devices.
 */
export async function getCachedThemePreference(
  uid: string,
): Promise<ThemePreference | null> {
  try {
    return parseTheme(await AsyncStorage.getItem(userThemeKey(uid)));
  } catch (error) {
    console.warn("Could not read the cached theme preference", error);
    return null;
  }
}

export async function fetchThemePreference(
  uid: string,
): Promise<ThemePreference | null> {
  assertCurrentUser(uid);
  await assertOnline();

  const snapshot = await getDoc(settingsDocument(uid));

  if (!snapshot.exists()) {
    return null;
  }

  const theme = snapshot.data().theme;

  return isThemePreference(theme) ? theme : null;
}

export async function cacheThemePreference(
  uid: string,
  preference: ThemePreference,
): Promise<void> {
  try {
    await AsyncStorage.setItem(userThemeKey(uid), JSON.stringify(preference));
  } catch (error) {
    console.warn("Could not cache the theme preference", error);
  }
}

export async function saveThemePreference(
  uid: string,
  preference: ThemePreference,
): Promise<void> {
  assertCurrentUser(uid);

  await cacheThemePreference(uid, preference);
  await assertOnline();

  await setDoc(
    settingsDocument(uid),
    {
      theme: preference,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function clearCachedThemePreference(uid: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(userThemeKey(uid));
  } catch (error) {
    console.warn("Could not clear the cached theme preference", error);
  }
}

export async function deleteUserSettings(uid: string): Promise<void> {
  assertCurrentUser(uid);
  await deleteDoc(settingsDocument(uid));
}
