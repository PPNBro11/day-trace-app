import * as SQLite from "expo-sqlite";

const DATABASE_NAME = "daytrace.db";

interface Migration {
  version: number;
  up: (database: SQLite.SQLiteDatabase) => Promise<void>;
}

const migrations: Migration[] = [
  {
    version: 1,
    up: async (database) => {
      await database.execAsync(`
        CREATE TABLE IF NOT EXISTS journal_entries (
          id TEXT PRIMARY KEY NOT NULL,
          title TEXT NOT NULL DEFAULT '',
          content TEXT NOT NULL DEFAULT '',
          entry_date TEXT NOT NULL,
          category TEXT NOT NULL DEFAULT 'other',
          prompt_id TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_journal_entries_entry_date
          ON journal_entries (entry_date);
        CREATE INDEX IF NOT EXISTS idx_journal_entries_created_at
          ON journal_entries (created_at);
        CREATE INDEX IF NOT EXISTS idx_journal_entries_updated_at
          ON journal_entries (updated_at);

        CREATE TABLE IF NOT EXISTS photo_attachments (
          id TEXT PRIMARY KEY NOT NULL,
          entry_id TEXT NOT NULL,
          local_uri TEXT NOT NULL,
          created_at TEXT NOT NULL,
          FOREIGN KEY (entry_id) REFERENCES journal_entries (id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_photo_attachments_entry_id
          ON photo_attachments (entry_id);
      `);
    },
  },
  {
    version: 2,
    up: async (database) => {
      await database.execAsync(`
        CREATE TABLE IF NOT EXISTS app_settings (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL
        );
      `);
    },
  },
  {
    version: 3,
    up: async (database) => {
      // Nullable on purpose: entries created before moods existed keep NULL
      // until the user picks a mood, so we never invent a mood for old data.
      await database.execAsync(`
        ALTER TABLE journal_entries ADD COLUMN mood TEXT;
      `);
    },
  },
];

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function migrate(database: SQLite.SQLiteDatabase): Promise<void> {
  const versionRow = await database.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version",
  );
  let currentVersion = versionRow?.user_version ?? 0;

  for (const migration of migrations) {
    if (migration.version <= currentVersion) {
      continue;
    }

    await database.withTransactionAsync(async () => {
      await migration.up(database);
      await database.execAsync(`PRAGMA user_version = ${migration.version}`);
    });

    currentVersion = migration.version;
  }
}

async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  const database = await SQLite.openDatabaseAsync(DATABASE_NAME);
  await database.execAsync("PRAGMA journal_mode = WAL;");
  await database.execAsync("PRAGMA foreign_keys = ON;");
  await migrate(database);
  return database;
}

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openDatabase().catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}
