import { failSoft } from "@/lib/fail-soft";
import { getSiteSettings } from "@/lib/site-settings";

const BOARD_CALENDAR_PATH = /^\/calendar\/ical\/[^/]+\/private-[0-9a-f]+\/basic\.ics$/i;

export function parseBoardCalendarAddress(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  const isGoogleCalendar =
    url.protocol === "https:" &&
    url.hostname === "calendar.google.com" &&
    url.port === "" &&
    url.username === "" &&
    url.password === "" &&
    url.search === "" &&
    url.hash === "";
  if (!isGoogleCalendar || !BOARD_CALENDAR_PATH.test(url.pathname)) return null;
  return url.toString();
}

export async function getBoardCalendarAddress(): Promise<string | null> {
  const settings = await failSoft(getSiteSettings(), null);
  return settings?.boardCalendarAddress ?? null;
}
