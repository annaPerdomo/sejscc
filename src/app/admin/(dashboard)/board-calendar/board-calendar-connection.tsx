"use client";

import { useEffect, useRef, useState } from "react";
import { AdminCard } from "@/components/admin/admin-card";
import { AdminDisclosure } from "@/components/admin/admin-disclosure";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { disconnectBoardCalendar } from "../settings/actions";
import { BoardCalendarForm } from "./board-calendar-form";

const CONNECT_STEPS = [
  "On a computer, open Google Calendar.",
  "Next to the board's calendar, open its “Settings and sharing”.",
  "Scroll to “Integrate calendar”.",
  "Copy “Secret address in iCal format”.",
  "Paste it below and save.",
];

export function BoardCalendarConnection({ connected }: { connected: boolean }) {
  const [status, setStatus] = useState("");
  const statusRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (status) statusRef.current?.focus();
  }, [status]);

  async function disconnect() {
    const result = await disconnectBoardCalendar();
    if (result.ok) setStatus("Disconnected. The board calendar is no longer shown.");
    return result;
  }

  return (
    <div className="mt-8">
      {connected ? (
        <AdminDisclosure summary="Change the calendar connection">
          <div className="mt-5 flex flex-col gap-6">
            <BoardCalendarForm
              onConnected={() => setStatus("Connected. The board calendar shows above.")}
            />
            <ConfirmDeleteButton
              action={disconnect}
              label="Disconnect"
              prompt="Stop showing the board calendar here?"
              confirmLabel="Yes, disconnect"
              busyLabel="Disconnecting…"
            />
          </div>
        </AdminDisclosure>
      ) : (
        <AdminCard>
          <h2 className="font-semibold text-ink">Connect the board&rsquo;s Google Calendar</h2>
          <ol className="mt-4 mb-6 list-decimal space-y-1 pl-5 text-ink-soft">
            {CONNECT_STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <BoardCalendarForm
            onConnected={() => setStatus("Connected. The board calendar shows above.")}
          />
        </AdminCard>
      )}
      <p
        ref={statusRef}
        role="status"
        aria-live="polite"
        tabIndex={-1}
        className="mt-4 text-sm font-medium text-indigo-deep outline-none empty:mt-0"
      >
        {status}
      </p>
    </div>
  );
}
