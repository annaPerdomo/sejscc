"use client";

import { useState, type FormEvent } from "react";
import { AdminAlert } from "@/components/admin/admin-alert";
import { AdminButton, AdminFormActions } from "@/components/admin/admin-button";
import { AdminTextField } from "@/components/admin/admin-field";
import { expectOk } from "@/lib/action-result";
import { connectBoardCalendar } from "../settings/actions";

export function BoardCalendarForm({ onConnected }: { onConnected: () => void }) {
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!address.trim()) {
      setError("Paste the secret address from Google Calendar first.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      expectOk(await connectBoardCalendar(address));
      setAddress("");
      onConnected();
    } catch (e) {
      setError(
        e instanceof Error && e.message
          ? e.message
          : "Something went wrong saving the calendar. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <AdminTextField
        label="Secret address from Google Calendar"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        maxLength={500}
        autoComplete="off"
        spellCheck={false}
      />
      {error && (
        <div className="mt-5">
          <AdminAlert>{error}</AdminAlert>
        </div>
      )}
      <div className="mt-6">
        <AdminFormActions>
          <AdminButton type="submit" variant="primary" disabled={busy}>
            {busy ? "Checking…" : "Save"}
          </AdminButton>
        </AdminFormActions>
      </div>
    </form>
  );
}
