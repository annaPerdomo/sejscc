import { redirect } from "next/navigation";
import { AdminPageWidth } from "@/components/admin/admin-page-width";
import { ExternalLink } from "@/components/external-link";
import { FacilityCalendar } from "@/components/facility-calendar";
import { getCurrentUser } from "@/lib/admin";
import { getBoardCalendarAddress } from "@/lib/board-calendar";
import { getCalendarFeedAt } from "@/lib/calendar-feed";
import { buildMonthView, parseMonthParam } from "@/lib/calendar-month";
import { getDictionaryFor } from "@/lib/dictionaries";
import { isAdminRole, wallClockNow } from "@/lib/format";
import { BoardCalendarConnection } from "./board-calendar-connection";

export const dynamic = "force-dynamic";

const GOOGLE_CALENDAR_URL = "https://calendar.google.com/calendar/";

export default async function BoardCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[] }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const [{ month }, address, dict] = await Promise.all([
    searchParams,
    getBoardCalendarAddress(),
    getDictionaryFor("en"),
  ]);
  const canConnect = isAdminRole(user.role);
  const feed = address ? await getCalendarFeedAt(address, { cache: "no-store" }) : null;
  const now = wallClockNow();
  const monthView = feed
    ? buildMonthView({
        feed,
        month: parseMonthParam(month),
        now,
        locale: "en",
        hrefFor: (target) => `/admin/board-calendar?month=${target}`,
      })
    : null;
  const copy = dict.events.calendars;

  return (
    <AdminPageWidth>
      <h1 className="font-display text-3xl text-ink">Board calendar</h1>
      <p className="mt-1 max-w-xl text-stone">
        Only people who can sign in here can see this calendar. To add or change a meeting, open
        the board&rsquo;s calendar in Google Calendar.
      </p>
      <p className="mt-3 mb-8">
        <ExternalLink
          href={GOOGLE_CALENDAR_URL}
          className="link-arrow font-display text-base font-semibold text-indigo hover:text-indigo-deep"
        >
          Open Google Calendar
        </ExternalLink>
      </p>

      {monthView ? (
        <FacilityCalendar
          key={monthView.shownMonth}
          monthLabel={monthView.monthLabel}
          weekdays={monthView.weekdays}
          weeks={monthView.weeks}
          todayKey={monthView.todayKey}
          initialKey={monthView.initialKey}
          previousHref={monthView.previousHref}
          nextHref={monthView.nextHref}
          todayHref={monthView.todayHref}
          labels={copy.month}
          spaceLabels={copy.spaces}
          filterBySpace={false}
        />
      ) : address ? (
        <div role="alert" className="text-ink-soft">
          <p>The board calendar couldn&rsquo;t be loaded right now. Try again in a few minutes.</p>
          {canConnect && (
            <p className="mt-2">
              If someone reset the calendar&rsquo;s secret address in Google Calendar, paste the
              new one under “Change the calendar connection” below.
            </p>
          )}
        </div>
      ) : (
        !canConnect && (
          <p className="text-ink-soft">
            An administrator needs to connect the board&rsquo;s Google Calendar before it shows
            here.
          </p>
        )
      )}

      {canConnect && <BoardCalendarConnection connected={Boolean(address)} />}
    </AdminPageWidth>
  );
}
