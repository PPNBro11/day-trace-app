const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function isDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_KEY_PATTERN.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year, month - 1, day, 12, 0, 0, 0);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function fromDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function todayKey(at: Date = new Date()): string {
  return toDateKey(at);
}

/**
 * Time-of-day greeting for the Home header.
 * Morning runs 5:00–11:59, afternoon 12:00–17:59, evening 18:00–4:59.
 */
export function getGreeting(at: Date = new Date()): string {
  const hour = at.getHours();

  if (hour >= 5 && hour < 12) {
    return "Good morning";
  }

  if (hour >= 12 && hour < 18) {
    return "Good afternoon";
  }

  return "Good evening";
}

/**
 * Moves a calendar date by whole years, clamping to the last day of the month
 * so 29 February does not roll over into March.
 */
export function shiftYears(dateKey: string, years: number): string {
  const date = fromDateKey(dateKey);
  const targetYear = date.getFullYear() + years;
  const targetMonth = date.getMonth();
  const lastDayOfMonth = new Date(
    targetYear,
    targetMonth + 1,
    0,
    12,
  ).getDate();

  return toDateKey(
    new Date(
      targetYear,
      targetMonth,
      Math.min(date.getDate(), lastDayOfMonth),
      12,
    ),
  );
}

export function isSelectableDate(
  dateKey: string,
  today: string,
  datesWithEntries: ReadonlySet<string>,
): boolean {
  if (!isDateKey(dateKey) || !isDateKey(today)) {
    return false;
  }

  if (dateKey === today) {
    return true;
  }

  if (dateKey > today) {
    return false;
  }

  return datesWithEntries.has(dateKey);
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function addDaysToKey(dateKey: string, amount: number): string {
  return toDateKey(addDays(fromDateKey(dateKey), amount));
}

export function startOfWeekMonday(date: Date): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  const day = start.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + diff);
  return start;
}

export function getWeekDays(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
}

export function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 1);
  const diff = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
    Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  return Math.floor(diff / 86_400_000);
}

export function formatWeekdayShort(date: Date): string {
  return date.toLocaleDateString(undefined, { weekday: "short" });
}

export function formatHeaderDate(date: Date): string {
  return date
    .toLocaleDateString(undefined, {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
    .toUpperCase();
}

export function formatLongDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatEntryTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatShortDate(date: Date, includeYear = false): string {
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}

/** Header stamp for the editor, e.g. "Sat, 31 Oct · 7:42 PM". */
export function formatEntryStamp(
  entryDate: string,
  isoTimestamp: string,
): string {
  const date = fromDateKey(entryDate);
  const includeYear = date.getFullYear() !== new Date().getFullYear();
  const dateLabel = formatShortDate(date, includeYear);
  const time = formatEntryTime(isoTimestamp);

  return time ? `${dateLabel} · ${time}` : dateLabel;
}

export function isSameDayKey(dateKey: string, comparisonKey: string): boolean {
  return dateKey === comparisonKey;
}

/**
 * Short, human phrase for when an entry was written, used by the Home memory
 * card. Whole days are compared in UTC so DST changes cannot shift the result.
 */
export function formatRelativeDay(
  dateKey: string,
  today: string,
): string {
  const date = fromDateKey(dateKey);
  const todayDate = fromDateKey(today);
  const dayDiff = Math.round(
    (Date.UTC(
      todayDate.getFullYear(),
      todayDate.getMonth(),
      todayDate.getDate(),
    ) -
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())) /
      86_400_000,
  );

  if (dayDiff <= 0) {
    return "today";
  }

  if (dayDiff === 1) {
    return "yesterday";
  }

  if (dayDiff < 7) {
    return `${dayDiff} days ago`;
  }

  if (dayDiff < 28) {
    const weeks = Math.round(dayDiff / 7);
    return weeks <= 1 ? "last week" : `${weeks} weeks ago`;
  }

  const sameMonthAndDay =
    date.getMonth() === todayDate.getMonth() &&
    date.getDate() === todayDate.getDate();

  if (sameMonthAndDay) {
    const years = todayDate.getFullYear() - date.getFullYear();

    if (years >= 1) {
      return years === 1 ? "1 year ago" : `${years} years ago`;
    }
  }

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
