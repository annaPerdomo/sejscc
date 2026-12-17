"use client";

import { useActionState, useState } from "react";
import { unlockDocumentary, type UnlockState } from "./actions";

const INITIAL_STATE: UnlockState = { error: null };

export function DocumentaryPasscodeForm({
  lang,
  labels,
}: {
  lang: string;
  labels: { passcode: string; submit: string; wrong: string; unavailable: string };
}) {
  const [state, action, pending] = useActionState(unlockDocumentary, INITIAL_STATE);
  const [passcode, setPasscode] = useState("");
  const message = state.error === "wrong" ? labels.wrong : state.error === "unavailable" ? labels.unavailable : "";

  return (
    <form action={action} className="mx-auto mt-10 flex max-w-md flex-col gap-4 text-left">
      <input type="hidden" name="lang" value={lang} />
      <label className="flex flex-col gap-2 font-display text-lg font-semibold text-white">
        {labels.passcode}
        <input
          type="text"
          name="passcode"
          value={passcode}
          onChange={(event) => setPasscode(event.target.value)}
          required
          maxLength={200}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="min-h-12 w-full rounded-lg border border-white/30 bg-white px-4 py-3 text-lg font-normal text-ink outline-none focus-visible:ring-4 focus-visible:ring-sky"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="button-light min-h-12 w-full px-7 py-3 text-lg disabled:opacity-70"
      >
        {labels.submit}
      </button>
      <p role="alert" className="min-h-6 text-base leading-relaxed text-white empty:min-h-0">
        {pending ? "" : message}
      </p>
    </form>
  );
}
