import { getDatabase } from "./database";

export type ThemePreference = "system" | "light" | "dark";

const THEME_PREFERENCE_KEY = "theme_preference";

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

export async function getThemePreference(): Promise<ThemePreference> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ value: string }>(
    "SELECT value FROM app_settings WHERE key = ?",
    THEME_PREFERENCE_KEY,
  );

  return isThemePreference(row?.value) ? row.value : "system";
}

export async function saveThemePreference(
  preference: ThemePreference,
): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT INTO app_settings (key, value)
     VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    THEME_PREFERENCE_KEY,
    preference,
  );
}
