import assert from "node:assert/strict";
import test from "node:test";

import { isSelectableDate, todayKey } from "./date.ts";

test("today is selectable even with no entries", () => {
  assert.equal(
    isSelectableDate("2026-11-02", "2026-11-02", new Set()),
    true,
  );
});

test("a past day with entries is selectable", () => {
  assert.equal(
    isSelectableDate(
      "2026-11-01",
      "2026-11-02",
      new Set(["2026-11-01"]),
    ),
    true,
  );
});

test("a past day without entries is not selectable", () => {
  assert.equal(
    isSelectableDate("2026-11-01", "2026-11-02", new Set()),
    false,
  );
});

test("tomorrow is not selectable", () => {
  assert.equal(
    isSelectableDate("2026-11-03", "2026-11-02", new Set()),
    false,
  );
  assert.equal(
    isSelectableDate(
      "2026-11-03",
      "2026-11-02",
      new Set(["2026-11-03"]),
    ),
    false,
  );
});

test("today uses the local calendar day", () => {
  assert.equal(
    todayKey(new Date(2026, 10, 2, 0, 30)),
    "2026-11-02",
  );
});

test("selection rolls over at local midnight", () => {
  const beforeMidnight = todayKey(new Date(2026, 10, 1, 23, 59, 59));
  const afterMidnight = todayKey(new Date(2026, 10, 2, 0, 0, 1));
  const entryDates = new Set(["2026-11-01"]);

  assert.equal(beforeMidnight, "2026-11-01");
  assert.equal(afterMidnight, "2026-11-02");
  assert.equal(
    isSelectableDate("2026-11-01", beforeMidnight, entryDates),
    true,
  );
  assert.equal(
    isSelectableDate("2026-11-02", beforeMidnight, entryDates),
    false,
  );
  assert.equal(
    isSelectableDate("2026-11-01", afterMidnight, entryDates),
    true,
  );
  assert.equal(
    isSelectableDate("2026-11-02", afterMidnight, entryDates),
    true,
  );
});
