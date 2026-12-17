import type { Metadata } from "next";
import { DatePage } from "@/components/date-page";
import { ExternalLink } from "@/components/external-link";
import { FacilityCalendar, type CalendarCell } from "@/components/facility-calendar";
import { GoogleCalendar } from "@/components/google-calendar";
import { KanjiWatermark } from "@/components/kanji-watermark";
import { SectionHeading } from "@/components/section-heading";
import { SectionKicker } from "@/components/section-kicker";
import {
  bookingsByDay,
  dayKey,
  getCalendarFeed,
  startOfDay,
  upcomingDates,
} from "@/lib/calendar-feed";
import { calendarSources, calendarSubscribeUrl } from "@/lib/calendars";
import { getDictionary, getDictionaryFor, getLocale } from "@/lib/dictionaries";
import {
  formatEventDay,
  formatEventMonth,
  formatLongDay,
  formatMonthYear,
  formatShortEventDate,
  formatShortWeekday,
  formatWeekday,
  wallClockNow,
} from "@/lib/format";
import { hasLocale, languageAlternates, localePath } from "@/lib/i18n";

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS_BACK = 12;
const MONTHS_AHEAD = 18;
const DATES_SHOWN = 8;
const DATES_WINDOW_DAYS = 366;
const A_SUNDAY = Date.UTC(2023, 0, 1);

type Props = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ month?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionaryFor(lang);
  return {
    title: dict.events.calendars.metaTitle,
    description: dict.events.calendars.metaDescription,
    alternates: languageAlternates(lang, "/calendar"),
  };
}

function monthIndex(date: Date): number {
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

function monthStart(index: number): Date {
  return new Date(Date.UTC(Math.floor(index / 12), index % 12, 1));
}

function monthParam(index: number): string {
  return monthStart(index).toISOString().slice(0, 7);
}

function requestedMonth(raw: string | string[] | undefined, current: number): number {
  const match = typeof raw === "string" ? /^(\d{4})-(0[1-9]|1[0-2])$/.exec(raw) : null;
  if (!match) return current;
  const index = Number(match[1]) * 12 + Number(match[2]) - 1;
  return Math.min(Math.max(index, current - MONTHS_BACK), current + MONTHS_AHEAD);
}

export default async function CalendarPage({ searchParams }: Props) {
  const [facilitiesSource, datesSource] = calendarSources;
  const [dict, locale, facilities, dates, { month: rawMonth }] = await Promise.all([
    getDictionary(),
    getLocale(),
    getCalendarFeed(facilitiesSource.calendarId),
    getCalendarFeed(datesSource.calendarId),
    searchParams,
  ]);
  const copy = dict.events.calendars;

  const today = startOfDay(wallClockNow());
  const todayKey = dayKey(today);
  const currentMonth = monthIndex(today);
  const shownMonth = requestedMonth(rawMonth, currentMonth);
  const from = monthStart(shownMonth);
  const before = monthStart(shownMonth + 1);
  const monthHref = (index: number) =>
    localePath(locale, index === currentMonth ? "/calendar" : `/calendar?month=${monthParam(index)}`);

  const monthBookings = facilities ? bookingsByDay(facilities, from, before, locale) : null;
  const cells: (CalendarCell | null)[] = Array.from({ length: from.getUTCDay() }, () => null);
  for (let day = from; day < before; day = new Date(day.getTime() + DAY_MS)) {
    const key = dayKey(day);
    cells.push({
      key,
      day: day.getUTCDate(),
      label: formatLongDay(day, locale),
      bookings: monthBookings?.get(key) ?? [],
    });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, row) =>
    cells.slice(row * 7, row * 7 + 7),
  );
  const weekdays = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(A_SUNDAY + i * DAY_MS);
    return { short: formatShortWeekday(day, locale), long: formatWeekday(day, locale) };
  });

  const schoolDates = dates
    ? upcomingDates(
        dates,
        today,
        new Date(today.getTime() + DATES_WINDOW_DAYS * DAY_MS),
        DATES_SHOWN,
      )
    : null;

  return (
    <>
      <section
        id="month"
        className="seigaiha-rings seigaiha-rings-fade relative scroll-mt-28 bg-paper pt-8 pb-20 sm:pt-10 sm:pb-24"
      >
        <div className="relative mx-auto max-w-wide px-5 sm:px-10 lg:px-16">
          <div className="enter-rise mb-6 flex flex-col gap-y-3 lg:flex-row lg:items-end lg:justify-between lg:gap-x-12">
            <div>
              <SectionKicker
                accent={copy.accent}
                caption={copy.caption}
                size="lg"
                entrance="load"
              />
              <SectionHeading as="h1" className="mt-3 sm:text-5xl">
                {copy.facilities.label}
              </SectionHeading>
            </div>
            <p className="max-w-xl text-lg leading-relaxed text-ink-soft">
              {copy.facilities.description}
            </p>
          </div>
          {facilities ? (
            <>
              <FacilityCalendar
                key={shownMonth}
                monthLabel={formatMonthYear(from, locale)}
                weekdays={weekdays}
                weeks={weeks}
                todayKey={todayKey}
                initialKey={shownMonth === currentMonth ? todayKey : dayKey(from)}
                previousHref={
                  shownMonth > currentMonth - MONTHS_BACK ? monthHref(shownMonth - 1) : null
                }
                nextHref={
                  shownMonth < currentMonth + MONTHS_AHEAD ? monthHref(shownMonth + 1) : null
                }
                todayHref={shownMonth === currentMonth ? null : monthHref(currentMonth)}
                labels={copy.month}
                spaceLabels={copy.spaces}
              />
              <p className="mt-6">
                <ExternalLink
                  href={calendarSubscribeUrl(facilitiesSource.calendarId)}
                  className="link-arrow font-display text-base font-semibold text-indigo hover:text-indigo-deep"
                >
                  {copy.openLabel}
                </ExternalLink>
              </p>
            </>
          ) : (
            <GoogleCalendar
              source={facilitiesSource}
              locale={locale}
              label={copy.facilities.label}
              description={copy.facilities.description}
              frameTitle={copy.facilities.frameTitle}
              openLabel={copy.openLabel}
              bare
            />
          )}
        </div>
      </section>

      <section
        id="dates"
        className="relative scroll-mt-28 overflow-clip bg-azure pt-16 pb-20 sm:pt-20 sm:pb-28"
      >
        <KanjiWatermark char="暦" className="-top-6 -right-10 text-indigo/5" />
        <div className="relative mx-auto max-w-wide px-5 sm:px-10 lg:px-16">
          {schoolDates ? (
            <>
              <div className="reveal-rise mb-10 max-w-3xl">
                <SectionKicker
                  accent={copy.dates.accent}
                  caption={copy.dates.caption}
                  tone="tinted"
                  size="lg"
                />
                <SectionHeading className="mt-4 sm:text-5xl">
                  {copy.comingEvents.label}
                </SectionHeading>
                <p className="mt-4 text-lg leading-relaxed text-ink-soft">
                  {copy.comingEvents.description}
                </p>
              </div>
              {schoolDates.length === 0 ? (
                <p className="text-lg leading-relaxed text-ink-soft">{copy.dates.none}</p>
              ) : (
                <ul className="reveal-stagger grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
                  {schoolDates.map((date) => {
                    const startInWords = formatShortEventDate(date.start, locale) ?? "";
                    const isRange = date.lastDay > date.start;
                    return (
                      <li
                        key={date.id}
                        className="reveal-bloom flex items-center gap-4 border-t border-ink/15 pt-6"
                      >
                        <DatePage
                          month={formatEventMonth(date.start, locale) ?? ""}
                          day={formatEventDay(date.start, locale) ?? ""}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="font-display text-xl leading-snug font-semibold text-pretty text-ink first-letter:uppercase">
                            {date.title}
                          </p>
                          <p className="mt-0.5 text-base text-ink-soft">
                            {isRange
                              ? copy.dates.range
                                  .replace("{start}", startInWords)
                                  .replace("{end}", formatShortEventDate(date.lastDay, locale) ?? "")
                              : startInWords}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="mt-10">
                <ExternalLink
                  href={calendarSubscribeUrl(datesSource.calendarId)}
                  className="link-arrow font-display text-base font-semibold text-indigo hover:text-indigo-deep"
                >
                  {copy.openLabel}
                </ExternalLink>
              </p>
            </>
          ) : (
            <GoogleCalendar
              source={datesSource}
              locale={locale}
              label={copy.comingEvents.label}
              description={copy.comingEvents.description}
              frameTitle={copy.comingEvents.frameTitle}
              openLabel={copy.openLabel}
            />
          )}
        </div>
      </section>
    </>
  );
}
