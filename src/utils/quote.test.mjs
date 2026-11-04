import assert from "node:assert/strict";
import test from "node:test";

import { QUOTES } from "../constants/quotes.ts";
import { createQuoteBag, isQuoteBag, pickNextQuote } from "./quote.ts";

/** Deterministic pseudo-random source so the bag tests are repeatable. */
function seededRandom(seed) {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function pickMany(bag, count, random) {
  const ids = [];
  let current = bag;

  for (let index = 0; index < count; index += 1) {
    const pick = pickNextQuote(current, QUOTES, random);
    assert.ok(pick, "expected a quote");
    ids.push(pick.quote.id);
    current = pick.bag;
  }

  return { ids, bag: current };
}

test("never shows the same quote twice in a row", () => {
  const random = seededRandom(7);
  const { ids } = pickMany(createQuoteBag(QUOTES, null, random), 500, random);

  for (let index = 1; index < ids.length; index += 1) {
    assert.notEqual(
      ids[index],
      ids[index - 1],
      `quote repeated at position ${index}`,
    );
  }
});

test("shows every quote once before the bag reshuffles", () => {
  const random = seededRandom(11);
  const { ids } = pickMany(
    createQuoteBag(QUOTES, null, random),
    QUOTES.length,
    random,
  );

  assert.equal(new Set(ids).size, QUOTES.length);
  assert.deepEqual(
    [...ids].sort(),
    QUOTES.map((quote) => quote.id).sort(),
  );
});

test("keeps going for a full second cycle without repeats inside it", () => {
  const random = seededRandom(23);
  const { ids } = pickMany(
    createQuoteBag(QUOTES, null, random),
    QUOTES.length * 2,
    random,
  );
  const secondCycle = ids.slice(QUOTES.length);

  assert.equal(new Set(secondCycle).size, QUOTES.length);
});

test("continues from the saved position after a reload", () => {
  const uninterrupted = pickMany(
    createQuoteBag(QUOTES, null, seededRandom(31)),
    5,
    seededRandom(31),
  );

  const firstRandom = seededRandom(31);
  let bag = createQuoteBag(QUOTES, null, firstRandom);
  const beforeReload = [];

  for (let index = 0; index < 3; index += 1) {
    const pick = pickNextQuote(bag, QUOTES, firstRandom);
    assert.ok(pick);
    beforeReload.push(pick.quote.id);
    bag = pick.bag;
  }

  const stored = JSON.parse(JSON.stringify(bag));
  assert.ok(isQuoteBag(stored), "stored bag should validate");

  const afterReload = pickNextQuote(stored, QUOTES, seededRandom(99));
  assert.ok(afterReload);
  assert.deepEqual(
    [...beforeReload, afterReload.quote.id],
    uninterrupted.ids.slice(0, 4),
  );
});

test("rejects malformed stored bag data", () => {
  assert.equal(isQuoteBag(null), false);
  assert.equal(isQuoteBag("nope"), false);
  assert.equal(isQuoteBag({ order: ["a"], position: -1 }), false);
  assert.equal(isQuoteBag({ order: [1, 2], position: 0 }), false);
  assert.equal(isQuoteBag({ order: ["a"], position: 0 }), true);
});
