/**
 * Shuffled "bag" logic for the Home quote.
 *
 * The bag walks through every quote once in random order before any repeats,
 * never shows the same quote twice in a row (including across a reshuffle),
 * and keeps its position so a cold start continues where it left off.
 *
 * Everything here is pure and has no React Native or database imports so it
 * can be unit tested directly.
 */
export interface QuoteBag {
  /** Quote ids in the order they will be shown for the current cycle. */
  order: string[];
  /** How many quotes from `order` have already been shown. */
  position: number;
  /** The last quote shown, used to avoid an immediate repeat. */
  lastShownId: string | null;
}

export type QuoteBagPick<TQuote extends { id: string }> = {
  bag: QuoteBag;
  quote: TQuote;
};

export type RandomSource = () => number;

const DEFAULT_RANDOM: RandomSource = Math.random;

export function shuffleQuoteIds(
  quoteIds: readonly string[],
  random: RandomSource = DEFAULT_RANDOM,
): string[] {
  const shuffled = [...quoteIds];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const current = shuffled[index];
    shuffled[index] = shuffled[swapIndex];
    shuffled[swapIndex] = current;
  }

  return shuffled;
}

export function createQuoteBag<TQuote extends { id: string }>(
  quotes: readonly TQuote[],
  lastShownId: string | null = null,
  random: RandomSource = DEFAULT_RANDOM,
): QuoteBag {
  return {
    order: shuffleQuoteIds(
      quotes.map((quote) => quote.id),
      random,
    ),
    position: 0,
    lastShownId,
  };
}

function isUsableOrder(
  order: readonly string[],
  quoteIds: readonly string[],
): boolean {
  if (order.length !== quoteIds.length) {
    return false;
  }

  const knownIds = new Set(quoteIds);

  return (
    new Set(order).size === order.length &&
    order.every((id) => knownIds.has(id))
  );
}

function normalizeBag<TQuote extends { id: string }>(
  bag: QuoteBag,
  quotes: readonly TQuote[],
  random: RandomSource,
): QuoteBag {
  if (!isUsableOrder(bag.order, quotes.map((quote) => quote.id))) {
    // The bundled list changed, or stored data was incomplete: start a fresh cycle.
    return createQuoteBag(quotes, bag.lastShownId, random);
  }

  return {
    order: bag.order,
    position: Math.min(Math.max(bag.position, 0), bag.order.length),
    lastShownId: bag.lastShownId ?? null,
  };
}

/**
 * Returns the next quote plus the bag state that must be persisted.
 * Returns null only when there are no quotes to choose from.
 */
export function pickNextQuote<TQuote extends { id: string }>(
  bag: QuoteBag,
  quotes: readonly TQuote[],
  random: RandomSource = DEFAULT_RANDOM,
): QuoteBagPick<TQuote> | null {
  if (quotes.length === 0) {
    return null;
  }

  const normalized = normalizeBag(bag, quotes, random);
  let order = normalized.order;
  let position = normalized.position;

  if (position >= order.length) {
    // The whole bag has been used: reshuffle for the next cycle.
    order = shuffleQuoteIds(
      quotes.map((quote) => quote.id),
      random,
    );
    position = 0;
  }

  if (order.length > 1 && order[position] === normalized.lastShownId) {
    // Never repeat across the cycle boundary: move the repeat one slot later.
    const swapIndex = (position + 1) % order.length;
    const current = order[position];
    order[position] = order[swapIndex];
    order[swapIndex] = current;
  }

  const quoteId = order[position];
  const quote = quotes.find((candidate) => candidate.id === quoteId);

  if (!quote) {
    return null;
  }

  return {
    bag: {
      order,
      position: position + 1,
      lastShownId: quoteId,
    },
    quote,
  };
}

/** Validates a value parsed from local storage before it is trusted. */
export function isQuoteBag(value: unknown): value is QuoteBag {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const { order, position, lastShownId } = candidate;

  if (
    !Array.isArray(order) ||
    !order.every((id: unknown) => typeof id === "string")
  ) {
    return false;
  }

  if (
    typeof position !== "number" ||
    !Number.isInteger(position) ||
    position < 0
  ) {
    return false;
  }

  // `lastShownId` may be missing in a bag stored by an older build; it is
  // treated as "nothing shown yet" rather than rejected.
  return (
    lastShownId === undefined ||
    lastShownId === null ||
    typeof lastShownId === "string"
  );
}
