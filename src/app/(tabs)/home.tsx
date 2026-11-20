import { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import {
  useFocusEffect,
  useRouter,
  type Href,
} from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { OnThisDayCard } from "@/components/home/OnThisDayCard";
import { QuoteCard } from "@/components/home/QuoteCard";
import { WeekDots } from "@/components/home/WeekDots";
import { PromptCard } from "@/components/journal/PromptCard";
import { getFloatingTabBarSpace } from "@/constants/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrentQuote } from "@/hooks/useCurrentQuote";
import { isCurrentUser } from "@/services/auth/authInstance";
import { describeFirestoreError } from "@/services/firestore/firestoreErrors";
import {
  getEntriesForDate,
  getEntryDates,
  getMostRecentEntry,
} from "@/services/journalService";
import { getPromptForToday } from "@/services/promptService";
import type { JournalEntryWithAttachments } from "@/types/journal";
import {
  formatHeaderDate,
  fromDateKey,
  getGreeting,
  getWeekDays,
  shiftYears,
  startOfWeekMonday,
  todayKey,
} from "@/utils/date";
import { computeStreak } from "@/utils/streak";

type HomeStatus = "loading" | "ready" | "error";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { uid } = useAuth();
  const { quote } = useCurrentQuote();
  const prompt = getPromptForToday();
  const today = todayKey();
  const greeting = getGreeting();
  const [entryDates, setEntryDates] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [memory, setMemory] = useState<JournalEntryWithAttachments | null>(null);
  const [status, setStatus] = useState<HomeStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    if (!uid) {
      setStatus("error");
      setErrorMessage("Please sign in to see your day.");
      return;
    }

    try {
      const dates = await getEntryDates(uid);
      const currentStreak = computeStreak(dates, today);
      const yearAgoEntries = await getEntriesForDate(uid, shiftYears(today, -1));
      // Entries come back oldest first, so the last one is the newest.
      const yearAgoMemory =
        yearAgoEntries.length > 0
          ? yearAgoEntries[yearAgoEntries.length - 1]
          : null;
      // Prefer a memory from a year ago. Otherwise fall back to the latest
      // entry so the card is useful before the journal is a year old.
      const nextMemory = yearAgoMemory ?? (await getMostRecentEntry(uid));

      if (!isCurrentUser(uid)) {
        return;
      }

      setEntryDates(dates);
      setStreak(currentStreak);
      setMemory(nextMemory);
      setErrorMessage(null);
      setStatus("ready");
    } catch (error) {
      if (!isCurrentUser(uid)) {
        return;
      }

      console.warn("Failed to load the home summary", error);
      setErrorMessage(
        describeFirestoreError(error, "We couldn't open your day."),
      );
      setStatus("error");
    }
  }, [today, uid]);

  useFocusEffect(
    useCallback(() => {
      void loadSummary();
    }, [loadSummary]),
  );

  const weekDays = useMemo(
    () => getWeekDays(startOfWeekMonday(fromDateKey(today))),
    [today],
  );
  const entryDateSet = useMemo(() => new Set(entryDates), [entryDates]);

  const openNewEntry = useCallback(() => {
    const href = {
      pathname: "/entry/new",
      params: { promptId: prompt.id },
    } as Href;
    router.push(href);
  }, [prompt.id, router]);

  const openEntry = useCallback(
    (entry: JournalEntryWithAttachments) => {
      router.push(`/entry/${entry.id}` as Href);
    },
    [router],
  );

  const retry = useCallback(() => {
    setStatus("loading");
    void loadSummary();
  }, [loadSummary]);

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: getFloatingTabBarSpace(insets.bottom, 32),
        }}
      >
        <View className="px-xl">
          <Text className="text-caption font-body-medium uppercase tracking-widest text-accent-text">
            {formatHeaderDate(fromDateKey(today))}
          </Text>
          <Text className="mt-xs text-display font-display-heavy text-content-primary">
            {greeting}
          </Text>
        </View>

        <View className="mt-lg px-xl">
          <QuoteCard quote={quote} />
        </View>

        <View className="mt-lg px-xl">
          <PromptCard
            prompt={prompt.text}
            onWrite={openNewEntry}
            variant="filled"
          />
        </View>

        {status === "ready" ? (
          <>
            <View className="mt-lg px-xl">
              <WeekDots
                days={weekDays}
                today={today}
                entryDates={entryDateSet}
                streak={streak}
              />
            </View>

            {memory ? (
              <View className="mt-lg px-xl">
                <OnThisDayCard
                  entry={memory}
                  today={today}
                  onPress={openEntry}
                />
              </View>
            ) : null}
          </>
        ) : null}

        {status === "error" ? (
          <View className="mt-lg px-xl">
            <View className="rounded-xxl border border-border bg-surface p-xl">
              <Text className="text-body font-heading text-content-primary">
                We couldn&rsquo;t open your day
              </Text>
              <Text className="mt-xs text-secondary text-content-secondary">
                {errorMessage ??
                  "Check your internet connection and try again."}
              </Text>
              <Pressable
                onPress={retry}
                accessibilityRole="button"
                accessibilityLabel="Try loading your day again"
                className="mt-md min-h-[44px] items-center justify-center self-start rounded-pill bg-primary-dark px-lg active:opacity-80"
              >
                <Text className="text-secondary font-heading text-content-on-primary">
                  Try again
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
