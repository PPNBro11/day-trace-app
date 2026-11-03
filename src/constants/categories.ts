import {
  CATEGORY_IDS,
  type CategoryId,
  type JournalCategory,
} from "../types/journal";

export const CATEGORIES: JournalCategory[] = [
  { id: "walk", label: "Walk" },
  { id: "food", label: "Food" },
  { id: "work", label: "Work" },
  { id: "social", label: "Social" },
  { id: "rest", label: "Rest" },
  { id: "other", label: "Other" },
];

const CATEGORY_MAP = new Map(CATEGORIES.map((category) => [category.id, category]));

export function isCategoryId(value: unknown): value is CategoryId {
  return (
    typeof value === "string" &&
    (CATEGORY_IDS as readonly string[]).includes(value)
  );
}

export function getCategory(value: unknown): JournalCategory {
  return isCategoryId(value)
    ? (CATEGORY_MAP.get(value) ?? CATEGORY_MAP.get("other")!)
    : (CATEGORY_MAP.get("other")!);
}
