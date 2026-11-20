import AsyncStorage from "@react-native-async-storage/async-storage";

import { QUOTES, type Quote } from "@/constants/quotes";
import {
  createQuoteBag,
  isQuoteBag,
  pickNextQuote,
  type QuoteBag,
} from "@/utils/quote";

const QUOTE_BAG_KEY = "daytrace.quote-bag";

async function readBag(): Promise<QuoteBag> {
  try {
    const stored = await AsyncStorage.getItem(QUOTE_BAG_KEY);

    if (stored) {
      const parsed: unknown = JSON.parse(stored);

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
  await AsyncStorage.setItem(QUOTE_BAG_KEY, JSON.stringify(bag));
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
