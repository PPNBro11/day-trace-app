import { useEffect, useState } from "react";
import { AppState, type AppStateStatus } from "react-native";

import type { Quote } from "@/constants/quotes";
import { pickNewQuote } from "@/services/quoteService";

/**
 * Brief trips out of the app (a permission dialog, the notification shade)
 * must not change the quote, so a foreground return only counts after this.
 */
export const QUOTE_BACKGROUND_THRESHOLD_MS = 5000;

/**
 * Holds the current Home quote.
 *
 * A new quote is only chosen when the screen mounts (app open) or when the app
 * returns to the foreground after at least QUOTE_BACKGROUND_THRESHOLD_MS.
 * Tab switches, rotation, theme changes and re-renders leave it untouched.
 */
export function useCurrentQuote(): { quote: Quote | null } {
  const [quote, setQuote] = useState<Quote | null>(null);

  useEffect(() => {
    let active = true;
    let inFlight = false;
    let leftForegroundAt: number | null = null;

    const applyQuote = (nextQuote: Quote | null) => {
      if (active && nextQuote) {
        setQuote(nextQuote);
      }
    };

    const requestQuote = () => {
      if (inFlight) {
        return;
      }

      inFlight = true;

      pickNewQuote()
        .then(applyQuote)
        .catch((error: unknown) => {
          console.warn("Could not choose a quote", error);
        })
        .finally(() => {
          inFlight = false;
        });
    };

    requestQuote();

    const handleAppStateChange = (status: AppStateStatus) => {
      if (status !== "active") {
        if (leftForegroundAt === null) {
          leftForegroundAt = Date.now();
        }
        return;
      }

      const awayFor =
        leftForegroundAt === null
          ? Number.POSITIVE_INFINITY
          : Date.now() - leftForegroundAt;

      leftForegroundAt = null;

      if (awayFor >= QUOTE_BACKGROUND_THRESHOLD_MS) {
        requestQuote();
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return { quote };
}
