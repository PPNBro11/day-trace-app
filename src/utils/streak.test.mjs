import assert from "node:assert/strict";
import test from "node:test";

import { computeStreak } from "./streak.ts";

test("an empty journal has no streak", () => {
  assert.equal(computeStreak([], "2026-11-19"), 0);
});

test("a single entry today starts a streak", () => {
  assert.equal(computeStreak(["2026-11-19"], "2026-11-19"), 1);
});

test("consecutive days ending today are counted", () => {
  assert.equal(
    computeStreak(
      ["2026-11-17", "2026-11-18", "2026-11-19"],
      "2026-11-19",
    ),
    3,
  );
});

test("a missing entry today does not break yesterday's streak", () => {
  assert.equal(
    computeStreak(["2026-11-17", "2026-11-18"], "2026-11-19"),
    2,
  );
});

test("an older latest entry ends the streak", () => {
  assert.equal(
    computeStreak(["2026-11-10", "2026-11-11"], "2026-11-19"),
    0,
  );
});

test("a gap only counts the days after it", () => {
  assert.equal(
    computeStreak(
      ["2026-11-10", "2026-11-18", "2026-11-19"],
      "2026-11-19",
    ),
    2,
  );
});

test("duplicate dates do not inflate the streak", () => {
  assert.equal(
    computeStreak(
      ["2026-11-19", "2026-11-19", "2026-11-18"],
      "2026-11-19",
    ),
    2,
  );
});
