import { createHmac, timingSafeEqual } from "node:crypto";
import { failSoft } from "@/lib/fail-soft";
import { getSiteSettings } from "@/lib/site-settings";
import { youtubeVideoId } from "@/lib/video";

export const DOCUMENTARY_COOKIE = "sejscc_documentary";

export function normalizePasscode(raw: string): string {
  return raw.trim().toLowerCase();
}

export async function getDocumentary(): Promise<{ videoId: string; passcode: string } | null> {
  const settings = await failSoft(getSiteSettings(), null);
  if (!settings?.documentaryVideoUrl || !settings.documentaryPasscode) return null;
  const videoId = youtubeVideoId(settings.documentaryVideoUrl);
  return videoId ? { videoId, passcode: settings.documentaryPasscode } : null;
}

export function documentaryAccessToken(passcode: string): string | null {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (!secret) return null;
  return createHmac("sha256", secret)
    .update(`documentary:${normalizePasscode(passcode)}`)
    .digest("hex");
}

export function tokensMatch(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function hasDocumentaryAccess(cookieValue: string | undefined, passcode: string): boolean {
  return tokensMatch(cookieValue, documentaryAccessToken(passcode));
}
