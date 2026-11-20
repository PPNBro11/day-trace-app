import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BookOpen from "lucide-react-native/icons/book-open";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import Plus from "lucide-react-native/icons/plus";

import { EmptyState } from "@/components/journal/EmptyState";
import { EntryCard } from "@/components/journal/EntryCard";
import { JournalSkeleton } from "@/components/journal/JournalSkeleton";
import { PromptCard } from "@/components/journal/PromptCard";
import { StreakPill } from "@/components/journal/StreakPill";
import { WeekStrip } from "@/components/journal/WeekStrip";
import { getFloatingTabBarSpace } from "@/constants/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { isCurrentUser } from "@/services/auth/authInstance";
import { describeFirestoreError } from "@/services/firestore/firestoreErrors";
import {
  deleteEntry,
  getEntriesForDate,
  getEntryDates,
} from "@/services/journalService";
import { getPromptForToday } from "@/services/promptService";
import { useTheme } from "@/theme/ThemeProvider";
import type { JournalEntryWithAttachments } from "@/types/journal";
import {
  formatHeaderDate,
  fromDateKey,
  isSelectableDate,
  todayKey,
} from "@/utils/date";
import { numberToWord } from "@/utils/format";
import { computeStreak } from "@/utils/streak";

type LoadStatus = "loading" | "ready" | "error";

function momentsCopy(count: number, isToday: boolean): string {
  const noun = count === 1 ? "moment" : "moments";

  if (count === 0) {
    return isToday ? "No moments yet today." : "No moments on this day.";
  }

  return isToday
    ? `${numberToWord(count)} ${noun} so far today.`
    : `${numberToWord(count)} ${noun} on this day.`;
}

export default function JournalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, shadows } = useTheme();
  const { uid } = useAuth();
  const tabBarSpace = getFloatingTabBarSpace(insets.bottom, 96);
  const fabBottom = getFloatingTabBarSpace(insets.bottom, 0) + 16;
  const today = todayKey();
  const [selectedDate, setSelectedDate] = useState(today);
  const [entries, setEntries] = useState<JournalEntryWithAttachments[]>([]);
  const [entryDates, setEntryDates] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const prompt = getPromptForToday();
  const isToday = selectedDate === today;
  const entryDateSet = useMemo(() => new Set(entryDates), [entryDates]);
  const entryDateSetRef = useRef(entryDateSet);

  useEffect(() => {
    entryDateSetRef.current = entryDateSet;
  }, [entryDateSet]);

  // Any future deep link or restored selection must call selectDate so disabled dates cannot be selected.
  const selectDate = useCallback(
    (dateKey: string) => {
      setSelectedDate(
        isSelectableDate(dateKey, today, entryDateSetRef.current)
          ? dateKey
          : today,
      );
    },
    [today],
  );

  const loadData = useCallback(async () => {
    if (!uid) {
      setErrorMessage("Please sign in to open your journal.");
      setStatus("error");
      return;
    }

    try {
      const dates = await getEntryDates(uid);
      const currentStreak = computeStreak(dates, today);
      const freshEntryDateSet = new Set(dates);
      const effectiveDate = isSelectableDate(
        selectedDate,
        today,
        freshEntryDateSet,
      )
        ? selectedDate
        : today;

      const dayEntries = await getEntriesForDate(uid, effectiveDate);

      if (!isCurrentUser(uid)) {
        return;
      }

      if (effectiveDate !== selectedDate) {
        selectDate(effectiveDate);
      }

      setEntries(dayEntries);
      setEntryDates(dates);
      setStreak(currentStreak);
      setErrorMessage(null);
      setStatus("ready");
    } catch (error) {
      if (!isCurrentUser(uid)) {
        return;
      }

      console.warn("Failed to load journal data", error);
      setErrorMessage(
        describeFirestoreError(error, "We couldn't open your journal."),
      );
      setStatus("error");
    }
  }, [selectedDate, selectDate, today, uid]);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadData();
    } finally {
      setRefreshing(false);
    }
  }, [loadData]);

  const openNewEntry = useCallback(
    (promptId?: string) => {
      const href = {
        pathname: "/entry/new",
        params: promptId ? { promptId } : {},
      } as Href;
      router.push(href);
    },
    [router],
  );

  const openEntry = useCallback(
    (entry: JournalEntryWithAttachments) => {
      router.push(`/entry/${entry.id}` as Href);
    },
    [router],
  );

  const confirmDelete = useCallback(
    (entry: JournalEntryWithAttachments) => {
      const displayTitle = entry.title.trim() || "this moment";

      Alert.alert(
        "Delete this moment?",
        `"${displayTitle}" will be removed from your journal.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: async () => {
              if (!uid) {
                return;
              }

              try {
                await deleteEntry(uid, entry.id);
                await loadData();
              } catch (error) {
                Alert.alert(
                  "Couldn't delete this moment",
                  describeFirestoreError(
                    error,
                    "Your entry is still in your journal. Please try again.",
                  ),
                );
              }
            },
          },
        ],
      );
    },
    [loadData, uid],
  );

  if (status === "loading") {
    return <JournalSkeleton />;
  }

  if (status === "error") {
    return (
      <View
        className="flex-1 bg-background px-xl"
        style={{ paddingTop: insets.top + 16, paddingBottom: tabBarSpace }}
      >
        <Text className="text-caption font-body-medium uppercase tracking-widest text-accent-text">
          {formatHeaderDate(fromDateKey(selectedDate))}
        </Text>
        <Text className="mt-xs text-hero font-display-heavy text-content-primary">
          Journal
        </Text>
        <EmptyState
          icon={<CircleAlert color={colors.accent.text} size={28} />}
          title="We couldn't open your journal"
          description={
            errorMessage ??
            "Check your internet connection and try again."
          }
          actionLabel="Try again"
          onAction={() => {
            setStatus("loading");
            void loadData();
          }}
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={entries}
        keyExtractor={(entry) => entry.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: tabBarSpace }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary.DEFAULT}
            colors={[colors.primary.DEFAULT]}
            progressBackgroundColor={colors.surface.DEFAULT}
          />
        }
        ListHeaderComponent={
          <View>
            <View
              className="px-xl"
              style={{ paddingTop: insets.top + 12 }}
            >
              <Text className="text-caption font-body-medium uppercase tracking-widest text-accent-text">
                {formatHeaderDate(fromDateKey(selectedDate))}
              </Text>
              <View className="mt-xs flex-row items-end">
                <Text className="flex-1 text-hero font-display-heavy text-content-primary">
                  Journal
                </Text>
                <View className="ml-md pb-xs">
                  <StreakPill streak={streak} />
                </View>
              </View>
              <Text className="mt-sm text-body font-body text-content-secondary">
                {momentsCopy(entries.length, isToday)}
              </Text>
            </View>

            <View className="mt-lg">
              <WeekStrip
                today={today}
                selectedDate={selectedDate}
                entryDates={entryDates}
                onSelectDate={selectDate}
              />
            </View>

            <View className="mt-xl px-xl pb-lg">
              <PromptCard
                prompt={prompt.text}
                onWrite={() => openNewEntry(prompt.id)}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={<BookOpen color={colors.accent.text} size={28} />}
            title={isToday ? "A quiet page" : "Nothing here yet"}
            description={
              isToday
                ? "No moments yet today. Tap the plus button to keep a small piece of it."
                : "There are no moments on this day. Add today's moment instead."
            }
            actionLabel="Add a moment"
            onAction={() => openNewEntry()}
          />
        }
        renderItem={({ item, index }) => (
          <View className="px-xl">
            <EntryCard
              entry={item}
              isLast={index === entries.length - 1}
              onPress={openEntry}
              onLongPress={confirmDelete}
            />
          </View>
        )}
      />

      <Pressable
        onPress={() => openNewEntry()}
        accessibilityRole="button"
        accessibilityLabel="Add a new moment"
        hitSlop={8}
        className="absolute right-xl h-14 w-14 items-center justify-center rounded-full bg-primary active:opacity-90"
        style={[shadows.floating, { bottom: fabBottom }]}
      >
        <Plus
          color={colors.content.onPrimary}
          size={26}
          strokeWidth={2.5}
        />
      </Pressable>
    </View>
  );
}
