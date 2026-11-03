import type { DailyPrompt } from "../types/journal";
import { fromDateKey, getDayOfYear, todayKey } from "../utils/date";

const PROMPTS: DailyPrompt[] = [
  { id: "smile", text: "What made you smile today?" },
  { id: "small-win", text: "What was one small win today?" },
  { id: "noticed", text: "What did you notice that others might have missed?" },
  { id: "grateful", text: "What are you grateful for right now?" },
  { id: "slow-down", text: "Where did you find a moment of calm today?" },
  { id: "person", text: "Who made your day a little better?" },
  { id: "taste", text: "What did you eat or drink that you enjoyed?" },
  { id: "outside", text: "When did you last step outside? What was it like?" },
  { id: "learned", text: "What is something small you learned today?" },
  { id: "look-forward", text: "What are you looking forward to tomorrow?" },
  { id: "kindness", text: "What kind thing did you do or receive today?" },
  { id: "ordinary", text: "What ordinary moment felt worth keeping?" },
];

export const DAILY_PROMPTS: readonly DailyPrompt[] = PROMPTS;

export function getPromptForDate(dateKey: string): DailyPrompt {
  const dayOfYear = getDayOfYear(fromDateKey(dateKey));
  return PROMPTS[dayOfYear % PROMPTS.length];
}

export function getPromptForToday(): DailyPrompt {
  return getPromptForDate(todayKey());
}

export function getPromptById(promptId: string | null | undefined): DailyPrompt | null {
  if (!promptId) {
    return null;
  }
  return PROMPTS.find((prompt) => prompt.id === promptId) ?? null;
}
