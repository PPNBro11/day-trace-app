import { useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { shadows } from "@/theme/tokens";
import {
  addDays,
  formatWeekdayShort,
  fromDateKey,
  isSelectableDate,
  startOfWeekMonday,
  toDateKey,
} from "@/utils/date";

const HORIZONTAL_PADDING = 20;
const CHIP_GAP = 6;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

type WeekStripProps = {
  today: string;
  selectedDate: string;
  entryDates: string[];
  onSelectDate: (dateKey: string) => void;
};

type Week = {
  key: string;
  days: Date[];
};

function weeksBetween(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / WEEK_MS);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function WeekStrip({
  today,
  selectedDate,
  entryDates,
  onSelectDate,
}: WeekStripProps) {
  const { width: windowWidth } = useWindowDimensions();
  const todayWeekStart = useMemo(
    () => startOfWeekMonday(fromDateKey(today)),
    [today],
  );
  const [initialRangeStart] = useState(() => {
    const earliest = entryDates[0];
    const earliestWeek =
      earliest && earliest <= today
        ? startOfWeekMonday(fromDateKey(earliest))
        : todayWeekStart;

    return earliestWeek < todayWeekStart ? earliestWeek : todayWeekStart;
  });
  const rangeStart = useMemo(() => {
    const earliest = entryDates[0];
    if (!earliest || earliest > today) {
      return initialRangeStart;
    }

    const earliestWeek = startOfWeekMonday(fromDateKey(earliest));
    return earliestWeek < initialRangeStart ? earliestWeek : initialRangeStart;
  }, [entryDates, initialRangeStart, today]);
  const weekCount = useMemo(
    () => Math.max(1, weeksBetween(rangeStart, todayWeekStart) + 1),
    [rangeStart, todayWeekStart],
  );
  const weeks = useMemo<Week[]>(
    () =>
      Array.from({ length: weekCount }, (_, index) => {
        const start = addDays(rangeStart, index * 7);
        return {
          key: toDateKey(start),
          days: Array.from({ length: 7 }, (__, dayIndex) =>
            addDays(start, dayIndex),
          ),
        };
      }),
    [rangeStart, weekCount],
  );
  const selectedWeekIndex = useMemo(
    () =>
      clamp(
        weeksBetween(
          rangeStart,
          startOfWeekMonday(fromDateKey(selectedDate)),
        ),
        0,
        weekCount - 1,
      ),
    [rangeStart, selectedDate, weekCount],
  );
  const entryDateSet = useMemo(() => new Set(entryDates), [entryDates]);
  const listRef = useRef<FlatList<Week>>(null);
  const visibleWeekIndex = useRef(selectedWeekIndex);

  useEffect(() => {
    if (selectedWeekIndex !== visibleWeekIndex.current) {
      listRef.current?.scrollToIndex({
        index: selectedWeekIndex,
        animated: true,
      });
      visibleWeekIndex.current = selectedWeekIndex;
    }
  }, [selectedWeekIndex]);

  return (
    <FlatList
      ref={listRef}
      horizontal
      pagingEnabled
      bounces={false}
      showsHorizontalScrollIndicator={false}
      data={weeks}
      keyExtractor={(week) => week.key}
      initialScrollIndex={selectedWeekIndex}
      getItemLayout={(_, index) => ({
        length: windowWidth,
        offset: windowWidth * index,
        index,
      })}
      onScrollToIndexFailed={({ index }) => {
        listRef.current?.scrollToOffset({
          offset: index * windowWidth,
          animated: false,
        });
      }}
      onMomentumScrollEnd={(event) => {
        const next = Math.round(
          event.nativeEvent.contentOffset.x / windowWidth,
        );
        if (next >= 0 && next < weeks.length) {
          visibleWeekIndex.current = next;
        }
      }}
      decelerationRate="fast"
      renderItem={({ item: week }) => (
        <View style={{ width: windowWidth }} className="items-center">
          <View
            className="w-full max-w-[480px] flex-row"
            style={{
              paddingHorizontal: HORIZONTAL_PADDING,
              columnGap: CHIP_GAP,
            }}
          >
            {week.days.map((day) => {
              const dateKey = toDateKey(day);
              const isToday = dateKey === today;
              const hasEntries = entryDateSet.has(dateKey);
              const isEnabled = isSelectableDate(
                dateKey,
                today,
                entryDateSet,
              );
              const isSelected = isEnabled && dateKey === selectedDate;
              const dateLabel = `${day.toLocaleDateString(undefined, {
                weekday: "long",
              })} ${day.toLocaleDateString(undefined, {
                day: "numeric",
                month: "long",
              })}`;
              const accessibilityLabel = isEnabled
                ? isToday
                  ? `${dateLabel}, today${
                      hasEntries ? ", has entries" : ""
                    }`
                  : `${dateLabel}, has entries`
                : `${dateLabel}, no entries`;

              return (
                <Pressable
                  key={dateKey}
                  disabled={!isEnabled}
                  onPress={
                    isEnabled ? () => onSelectDate(dateKey) : undefined
                  }
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: isSelected,
                    disabled: !isEnabled,
                  }}
                  accessibilityLabel={accessibilityLabel}
                  hitSlop={
                    isEnabled
                      ? { left: 2, right: 2, top: 2, bottom: 2 }
                      : undefined
                  }
                  className={`min-h-[76px] flex-1 items-center justify-center rounded-xl border py-sm ${
                    isSelected
                      ? "border-primary-dark bg-primary-dark"
                      : isEnabled
                        ? "border-border bg-surface"
                        : "border-divider bg-divider"
                  }`}
                  style={isSelected ? shadows.card : undefined}
                >
                  <Text
                    numberOfLines={1}
                    className={`text-caption font-body-medium ${
                      isSelected
                        ? "text-surface"
                        : isEnabled
                          ? "text-content-secondary"
                          : "text-content-muted"
                    }`}
                  >
                    {formatWeekdayShort(day)}
                  </Text>
                  <Text
                    numberOfLines={1}
                    className={`mt-xs text-card font-heading ${
                      isSelected
                        ? "text-surface"
                        : isEnabled
                          ? "text-content-primary"
                          : "text-content-muted"
                    }`}
                  >
                    {day.getDate()}
                  </Text>
                  <View
                    className={`mt-xs h-1 w-1 rounded-pill ${
                      isEnabled && hasEntries
                        ? isSelected
                          ? "bg-surface"
                          : "bg-primary"
                        : "bg-transparent"
                    }`}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    />
  );
}
