"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  DOCUMENTARY_COOKIE,
  documentaryAccessToken,
  getDocumentary,
  tokensMatch,
} from "@/lib/documentary";
import { defaultLocale, hasLocale, localePath } from "@/lib/i18n";

export type UnlockState = { error: "wrong" | "unavailable" | null; passcode: string };

const PASSCODE_MAX_LENGTH = 200;
const WRONG_PASSCODE_DELAY_MS = 1000;
const ACCESS_MAX_AGE_SECONDS = 60 * 60 * 24 * 90;

export async function unlockDocumentary(
  _previous: UnlockState,
  formData: FormData
): Promise<UnlockState> {
  const passcode = formData.get("passcode");
  const lang = formData.get("lang");
  const typed = typeof passcode === "string" ? passcode : "";

  const documentary = await getDocumentary();
  if (!documentary) return { error: "unavailable", passcode: typed };

  const storedToken = documentaryAccessToken(documentary.passcode);
  if (!storedToken) {
    console.error("Documentary passcode check is not configured: set AUTH_SECRET.");
    return { error: "unavailable", passcode: typed };
  }

  const token = typed.length <= PASSCODE_MAX_LENGTH ? documentaryAccessToken(typed) : null;
  if (!tokensMatch(token, storedToken)) {
    await new Promise((resolve) => setTimeout(resolve, WRONG_PASSCODE_DELAY_MS));
    return { error: "wrong", passcode: typed };
  }

  (await cookies()).set(DOCUMENTARY_COOKIE, storedToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ACCESS_MAX_AGE_SECONDS,
  });
  redirect(localePath(typeof lang === "string" && hasLocale(lang) ? lang : defaultLocale, "/documentary"));
}
