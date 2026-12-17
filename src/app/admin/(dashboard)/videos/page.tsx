import { headers } from "next/headers";
import { AdminPageWidth } from "@/components/admin/admin-page-width";
import { getSiteSettings } from "@/lib/site-settings";
import { DocumentaryForm } from "./documentary-form";
import { AboutVideoForm } from "./video-form";

export const dynamic = "force-dynamic";

async function documentaryAddress() {
  const host = (await headers()).get("host");
  if (!host) return "/documentary";
  const protocol = host.startsWith("localhost") ? "http" : "https";
  return `${protocol}://${host}/documentary`;
}

export default async function VideosPage() {
  const [settings, shareAddress] = await Promise.all([getSiteSettings(), documentaryAddress()]);

  return (
    <AdminPageWidth>
      <h1 className="font-display text-3xl text-ink">Videos</h1>
      <p className="mt-1 mb-8 max-w-xl text-stone">
        The YouTube videos that play on the home page, and the private documentary that only
        people with the passcode can watch.
      </p>

      <div className="flex max-w-2xl flex-col gap-8">
        <AboutVideoForm initialUrls={settings?.aboutVideoUrls ?? []} />
        <DocumentaryForm
          initialVideoUrl={settings?.documentaryVideoUrl ?? ""}
          initialPasscode={settings?.documentaryPasscode ?? ""}
          shareAddress={shareAddress}
        />
      </div>
    </AdminPageWidth>
  );
}
