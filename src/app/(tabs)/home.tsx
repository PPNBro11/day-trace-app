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
import { useCurrentQuote } from "@/hooks/useCurrentQuote";
import {
  getEntriesForDate,
  getEntryDates,
  getMostRecentEntry,
  getStreak,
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

type HomeStatus = "loading" | "ready" | "error";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { quote } = useCurrentQuote();
  const prompt = getPromptForToday();
  const today = todayKey();
  const greeting = getGreeting();
  const [entryDates, setEntryDates] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [memory, setMemory] = useState<JournalEntryWithAttachments | null>(null);
  const [status, setStatus] = useState<HomeStatus>("loading");

  const loadSummary = useCallback(async () => {
    try {
      const [dates, currentStreak] = await Promise.all([
        getEntryDates(),
        getStreak(),
      ]);
      const yearAgoEntries = await getEntriesForDate(shiftYears(today, -1));
      // Entries come back oldest first, so the last one is the newest.
      const yearAgoMemory =
        yearAgoEntries.length > 0
          ? yearAgoEntries[yearAgoEntries.length - 1]
          : null;
      // Prefer a memory from a year ago. Otherwise fall back to the latest
      // entry so the card is useful before the journal is a year old.
      const nextMemory = yearAgoMemory ?? (await getMostRecentEntry());

      setEntryDates(dates);
      setStreak(currentStreak);
      setMemory(nextMemory);
      setStatus("ready");
    } catch (error) {
      console.warn("Failed to load the home summary", error);
      setStatus("error");
    }
  }, [today]);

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
                Your moments are still stored on this device.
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
