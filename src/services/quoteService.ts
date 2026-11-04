import { QUOTES, type Quote } from "@/constants/quotes";
import {
  createQuoteBag,
  isQuoteBag,
  pickNextQuote,
  type QuoteBag,
} from "@/utils/quote";

import { getDatabase } from "./database";

const QUOTE_BAG_KEY = "quote_bag";

async function readBag(): Promise<QuoteBag> {
  try {
    const database = await getDatabase();
    const row = await database.getFirstAsync<{ value: string }>(
      "SELECT value FROM app_settings WHERE key = ?",
      QUOTE_BAG_KEY,
    );

    if (row) {
      const parsed: unknown = JSON.parse(row.value);

      if (isQuoteBag(parsed)) {
        return parsed;
      }
    }
  } catch (error) {
    console.warn("Could not read the quote bag", error);
  }

  return createQuoteBag(QUOTES);
}

async function saveBag(bag: QuoteBag): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT INTO app_settings (key, value)
     VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    QUOTE_BAG_KEY,
    JSON.stringify(bag),
  );
}

/**
 * Advances the bundled quote bag by one and persists the new position.
 * A failure to persist only costs the position, never the quote itself.
 */
export async function pickNewQuote(): Promise<Quote | null> {
  const bag = await readBag();
  const pick = pickNextQuote(bag, QUOTES);

  if (!pick) {
    return null;
  }

  try {
    await saveBag(pick.bag);
  } catch (error) {
    console.warn("Could not save the quote bag", error);
  }

  return pick.quote;
}
