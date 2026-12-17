"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AdminAlert } from "@/components/admin/admin-alert";
import { AdminButton } from "@/components/admin/admin-button";
import { AdminCard } from "@/components/admin/admin-card";
import { AdminTextField } from "@/components/admin/admin-field";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { expectOk } from "@/lib/action-result";
import { updateDocumentary } from "../settings/actions";

export function DocumentaryForm({
  initialVideoUrl,
  initialPasscode,
  shareAddress,
}: {
  initialVideoUrl: string;
  initialPasscode: string;
  shareAddress: string;
}) {
  const router = useRouter();
  const [videoUrl, setVideoUrl] = useState(initialVideoUrl);
  const [passcode, setPasscode] = useState(initialPasscode);
  const [shared, setShared] = useState(
    initialVideoUrl && initialPasscode ? { passcode: initialPasscode } : null
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError(null);
    setSaved("");
    setBusy(true);
    try {
      expectOk(await updateDocumentary({ videoUrl, passcode }));
      setShared({ passcode: passcode.trim() });
      setSaved("Saved — the documentary page is ready to share.");
      router.refresh();
    } catch (e) {
      setError(
        e instanceof Error && e.message
          ? e.message
          : "Something went wrong saving the documentary. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    const result = await updateDocumentary({ videoUrl: "", passcode: "" });
    if (result.ok) {
      setVideoUrl("");
      setPasscode("");
      setShared(null);
      setError(null);
      setSaved("Saved — the documentary page is gone.");
    }
    return result;
  }

  return (
    <form onSubmit={save}>
      <AdminCard>
        <h2 className="font-display text-xl text-ink">Private documentary</h2>
        <p className="mt-1 mb-5 text-sm leading-relaxed text-stone">
          A page that isn&rsquo;t in the menu. Visitors watch the film only after they enter the
          passcode. Signed-in board members always see it.
        </p>
        <div className="flex flex-col gap-5">
          <div>
            <AdminTextField
              label="YouTube link"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              maxLength={500}
              autoComplete="off"
            />
            <p className="mt-2 text-sm leading-relaxed text-stone">
              Upload the film to YouTube as Unlisted, then paste its link here.
            </p>
          </div>
          <div>
            <AdminTextField
              label="Passcode"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              minLength={6}
              maxLength={64}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
            <p className="mt-2 text-sm leading-relaxed text-stone">
              Anyone who has this passcode can watch. Change it to stop sharing with people who
              have the old one. Someone who has already watched could still pass the YouTube link
              along.
            </p>
          </div>
        </div>
        {shared && (
          <dl className="mt-5 rounded-lg bg-mist px-4 py-3 text-ink">
            <div className="flex flex-wrap gap-x-3">
              <dt className="font-medium">Link to share</dt>
              <dd className="break-all">
                <a href={shareAddress} className="text-indigo-deep underline">
                  {shareAddress}
                </a>
              </dd>
            </div>
            <div className="mt-1 flex flex-wrap gap-x-3">
              <dt className="font-medium">Passcode</dt>
              <dd className="break-all">{shared.passcode}</dd>
            </div>
          </dl>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <AdminButton type="submit" variant="primary" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </AdminButton>
          {shared && (
            <ConfirmDeleteButton
              action={remove}
              label="Remove the documentary"
              prompt="Take the documentary page down?"
              confirmLabel="Yes, remove it"
              busyLabel="Removing…"
            />
          )}
        </div>
        {error && (
          <div className="mt-3">
            <AdminAlert>{error}</AdminAlert>
          </div>
        )}
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-sm font-medium text-indigo-deep empty:mt-0"
        >
          {saved}
        </p>
      </AdminCard>
    </form>
  );
}
