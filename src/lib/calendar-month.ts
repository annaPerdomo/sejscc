import type { CalendarCell } from "@/components/facility-calendar";
import { bookingsByDay, dayKey, startOfDay } from "@/lib/calendar-feed";
import type { Feed } from "@/lib/ics-reader";
import { formatLongDay, formatMonthYear, formatShortWeekday, formatWeekday } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS_BACK = 12;
const MONTHS_AHEAD = 18;
const A_SUNDAY = Date.UTC(2023, 0, 1);

function monthIndex(date: Date): number {
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

function monthStart(index: number): Date {
  return new Date(Date.UTC(Math.floor(index / 12), index % 12, 1));
}

export function monthParam(date: Date): string {
  return monthStart(monthIndex(date)).toISOString().slice(0, 7);
}

export function parseMonthParam(raw: string | string[] | undefined): string | null {
  return typeof raw === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(raw) ? raw : null;
}

export function buildMonthView({
  feed,
  month,
  now,
  locale,
  hrefFor,
}: {
  feed: Feed;
  month: string | null;
  now: Date;
  locale: Locale;
  hrefFor: (month: string) => string;
}) {
  const today = startOfDay(now);
  const todayKey = dayKey(today);
  const currentMonth = monthIndex(today);
  const requested = month
    ? Number(month.slice(0, 4)) * 12 + Number(month.slice(5)) - 1
    : currentMonth;
  const shownMonth = Math.min(Math.max(requested, currentMonth - MONTHS_BACK), currentMonth + MONTHS_AHEAD);
  const from = monthStart(shownMonth);
  const before = monthStart(shownMonth + 1);
  const hrefAt = (index: number) => hrefFor(monthParam(monthStart(index)));

  const monthBookings = bookingsByDay(feed, from, before, locale);
  const cells: (CalendarCell | null)[] = Array.from({ length: from.getUTCDay() }, () => null);
  for (let day = from; day < before; day = new Date(day.getTime() + DAY_MS)) {
    const key = dayKey(day);
    cells.push({
      key,
      day: day.getUTCDate(),
      label: formatLongDay(day, locale),
      bookings: monthBookings.get(key) ?? [],
    });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  return {
    shownMonth,
    monthLabel: formatMonthYear(from, locale),
    weekdays: Array.from({ length: 7 }, (_, i) => {
      const day = new Date(A_SUNDAY + i * DAY_MS);
      return { short: formatShortWeekday(day, locale), long: formatWeekday(day, locale) };
    }),
    weeks: Array.from({ length: cells.length / 7 }, (_, row) => cells.slice(row * 7, row * 7 + 7)),
    todayKey,
    initialKey: shownMonth === currentMonth ? todayKey : dayKey(from),
    previousHref: shownMonth > currentMonth - MONTHS_BACK ? hrefAt(shownMonth - 1) : null,
    nextHref: shownMonth < currentMonth + MONTHS_AHEAD ? hrefAt(shownMonth + 1) : null,
    todayHref: shownMonth === currentMonth ? null : hrefAt(currentMonth),
  };
}
