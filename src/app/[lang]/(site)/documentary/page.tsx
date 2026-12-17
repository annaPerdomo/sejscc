import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { SectionKicker } from "@/components/section-kicker";
import { SiteVideo } from "@/components/site-video";
import { getCurrentUser } from "@/lib/admin";
import { getDictionary, getDictionaryFor, getLocale } from "@/lib/dictionaries";
import { DOCUMENTARY_COOKIE, getDocumentary, hasDocumentaryAccess } from "@/lib/documentary";
import { hasLocale, languageAlternates } from "@/lib/i18n";
import { DocumentaryPasscodeForm } from "./documentary-passcode-form";

type Props = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ preview?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionaryFor(lang);
  return {
    title: dict.documentary.metaTitle,
    robots: { index: false, follow: false },
    alternates: languageAlternates(lang, "/documentary"),
  };
}

export default async function DocumentaryPage({ searchParams }: Props) {
  const [documentary, user, dict, locale, cookieStore, { preview }] = await Promise.all([
    getDocumentary(),
    getCurrentUser(),
    getDictionary(),
    getLocale(),
    cookies(),
    searchParams,
  ]);
  if (!documentary && !user) notFound();
  const copy = dict.documentary;

  const showingLockedPreview = user !== null && preview === "locked";
  const hasAccess =
    user !== null ||
    (documentary !== null &&
      hasDocumentaryAccess(cookieStore.get(DOCUMENTARY_COOKIE)?.value, documentary.passcode));
  const showingFilm = documentary !== null && hasAccess && !showingLockedPreview;

  let lede = copy.lede;
  if (!documentary && !showingLockedPreview) lede = copy.unavailable;
  else if (showingFilm) lede = copy.unlockedLede;

  return (
    <section className="section-plum-scene min-h-page-hero text-white">
      <div className="relative mx-auto max-w-5xl px-4 pt-16 pb-20 sm:px-6 sm:pt-20 sm:pb-28 lg:px-10">
        <div className="enter-rise mx-auto max-w-2xl text-center">
          <SectionKicker
            accent={copy.kickerAccent}
            caption={copy.kickerCaption}
            tone="plum"
            size="lg"
            entrance="load"
            className="justify-center"
          />
          <h1 className="mt-4 font-display text-3xl leading-snug font-normal tracking-[0.02em] text-white sm:text-5xl">
            {copy.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-white/85">{lede}</p>
        </div>
        {showingFilm && (
          <SiteVideo
            videoId={documentary.videoId}
            title={copy.videoTitle}
            dark
            className="mx-auto mt-12 max-w-5xl"
          />
        )}
        {!hasAccess || showingLockedPreview ? (
          <div className="enter-rise">
            <DocumentaryPasscodeForm
              lang={locale}
              labels={{
                passcode: copy.passcodeLabel,
                submit: copy.submit,
                wrong: copy.wrongPasscode,
                unavailable: copy.unavailable,
              }}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
