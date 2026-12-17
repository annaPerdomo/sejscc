import type { Metadata } from "next";
import Image from "next/image";
import { BambooThicket } from "@/components/bamboo-grove";
import { DocumentLink } from "@/components/document-link";
import { GroupPortrait } from "@/components/group-portrait";
import { KanjiWatermark } from "@/components/kanji-watermark";
import { PhotoHero } from "@/components/photo-hero";
import { PhotoFrame } from "@/components/photo-frame";
import { SectionHeading } from "@/components/section-heading";
import { SectionKicker } from "@/components/section-kicker";
import { SectionDivider } from "@/components/section-divider";
import { getActiveGroups } from "@/lib/events";
import {
  FACILITY_USE_FORM_URL,
  FACILITY_USE_TERMS_URL,
  NEW_CLUB_FORM_URL,
  NEW_CLUB_PROCEDURE_URL,
} from "@/lib/groups";
import { getDictionary, getDictionaryFor, getLocale } from "@/lib/dictionaries";
import { hasLocale, languageAlternates } from "@/lib/i18n";
import { getCenterContact } from "@/lib/site-settings";
import { groupsPhotos } from "@/lib/photos";
import { getSitePhotos, slotPhoto } from "@/lib/site-photos";

export const revalidate = 300;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionaryFor(lang);
  return {
    title: dict.groups.metaTitle,
    description: dict.groups.metaDescription,
    alternates: languageAlternates(lang, "/groups"),
  };
}

export default async function GroupsPage() {
  const [lang, dict, groups, contact, photos] = await Promise.all([
    getLocale(),
    getDictionary(),
    getActiveGroups(),
    getCenterContact(),
    getSitePhotos(),
  ]);
  const startPhoto = slotPhoto(photos, "groups.start", dict.groups.usePhotoAlt, lang);

  const heroPhotos = groupsPhotos.heroRotation.map((_src, i) =>
    slotPhoto(photos, `groups.hero-rotation.${i}`, dict.groups.heroRotationAlts[i], lang)
  );

  return (
    <>
      <PhotoHero
        photo={heroPhotos[0].src}
        photoAlt={heroPhotos[0].alt}
        photoFraming={heroPhotos[0].framing}
        photos={heroPhotos}
        rotationLabels={{
          pause: dict.groups.heroPause,
          play: dict.groups.heroPlay,
          list: dict.groups.heroPhotosList,
          photo: dict.groups.heroPhotoLabel,
        }}
        accent={dict.groups.kickerAccent}
        caption={dict.groups.kickerCaption}
        titleLine1={dict.groups.titleLine1}
        titleLine2={dict.groups.titleLine2}
        lede={<p>{dict.groups.lede}</p>}
        short
        actions={
          <a
            href="#club"
            className="link-arrow py-2 font-display text-lg font-semibold text-sky hover:text-white"
          >
            {dict.groups.startCta}
          </a>
        }
      />

      <section id="directory" className="section-wash-groups relative z-10 scroll-mt-28 pt-10 pb-6 sm:pt-14 sm:pb-8 lg:pb-12">
        <BambooThicket />
        <div className="relative mx-auto max-w-wide px-5 sm:px-10 lg:px-16">
          <div className="reveal-rise mb-12 max-w-3xl">
            <SectionKicker
              accent={dict.groups.directoryAccent}
              caption={dict.groups.directoryCaption}
              size="lg"
            />
            <SectionHeading className="mt-4 sm:text-5xl">
              {dict.groups.directoryTitle}
            </SectionHeading>
          </div>
          {groups.length > 0 ? (
            <div className="reveal-stagger-2-3 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-12 2xl:grid-cols-4">
              {groups.map((group) => (
                <GroupPortrait key={group.id} group={group} />
              ))}
            </div>
          ) : (
            <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">
              {dict.groups.empty}
            </p>
          )}
        </div>
      </section>

      <SectionDivider ornament="seigaiha" align="start" />
      <section id="start" className="relative isolate scroll-mt-28 overflow-clip bg-ink-deep text-white">
        <div className="absolute inset-0 -z-10">
          <PhotoFrame framing={startPhoto.framing}>
            <Image
              src={startPhoto.src}
              alt={startPhoto.alt}
              fill
              sizes="100vw"
              className="ken-burns-out object-cover"
            />
          </PhotoFrame>
          {/* The wash keeps white copy at AA over the bright dojo walls. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-ink-deep/90 via-ink-deep/80 to-ink-deep/95 lg:bg-gradient-to-r lg:from-ink-deep/95 lg:via-ink-deep/85 lg:to-ink-deep/40"
          />
        </div>
        <div className="relative mx-auto flex max-w-wide flex-col gap-10 px-5 py-20 sm:px-10 sm:py-28 lg:px-16 lg:py-36">
          <div className="reveal-rise max-w-2xl">
            <SectionKicker
              accent={dict.groups.startAccent}
              caption={dict.groups.startCaption}
              tone="photo"
              size="lg"
            />
            <h2 className="mt-5 font-display text-5xl leading-tight font-light sm:text-6xl">
              <span className="block text-white">{dict.groups.useTitleLine1}</span>
              <span className="block font-normal text-sky">{dict.groups.useTitleLine2}</span>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-white/90 sm:text-xl">
              {dict.groups.useBefore}
              <a
                href={`mailto:${contact.email}`}
                data-edit-record="contact:email"
                className="font-semibold text-white underline decoration-sky underline-offset-4 hover:text-sky"
              >
                {contact.email}
              </a>
              {dict.groups.useBetween}
              <a
                href={contact.phoneHref}
                data-edit-record="contact:phone"
                className="font-semibold text-white underline decoration-sky underline-offset-4 hover:text-sky"
              >
                {contact.phone}
              </a>
              {dict.groups.useAfter}
            </p>
            <p className="mt-4 text-lg leading-relaxed text-white/85">{dict.groups.useFit}</p>
          </div>
          <div className="reveal-rise flex flex-col gap-3 sm:flex-row">
            <a
              href={`mailto:${contact.email}`}
              className="button-donate rounded-lg px-8 py-4 text-center font-display text-base font-semibold text-white"
            >
              {dict.groups.useEmailCta}
            </a>
            <a
              href={contact.phoneHref}
              className="button-outline-light px-8 py-3.5 text-center text-base"
            >
              {dict.groups.useCallCta}
            </a>
          </div>
        </div>
      </section>
      <SectionDivider ornament="blossom" align="end" />

      <div className="grid lg:grid-cols-2">
        {[
          {
            id: "room",
            surface: "bg-azure",
            watermark: "室",
            copy: dict.groups.room,
            note: dict.groups.room.eligibility,
            documents: [
              {
                href: FACILITY_USE_FORM_URL,
                format: dict.groups.formatPdf,
                label: dict.groups.room.formLabel,
                description: dict.groups.room.formDescription,
              },
              {
                href: FACILITY_USE_TERMS_URL,
                format: dict.groups.formatPdf,
                label: dict.groups.room.termsLabel,
                description: dict.groups.room.termsDescription,
              },
            ],
          },
          {
            id: "club",
            surface: "bg-cream",
            watermark: "部",
            copy: dict.groups.club,
            note: dict.groups.club.mission,
            documents: [
              {
                href: NEW_CLUB_PROCEDURE_URL,
                format: dict.groups.formatDoc,
                label: dict.groups.club.procedureLabel,
                description: dict.groups.club.procedureDescription,
              },
              {
                href: NEW_CLUB_FORM_URL,
                format: dict.groups.formatPdf,
                label: dict.groups.club.formLabel,
                description: dict.groups.club.formDescription,
              },
            ],
          },
        ].map((panel) => (
          <section
            key={panel.id}
            id={panel.id}
            className={`relative scroll-mt-28 overflow-clip px-5 py-16 sm:px-10 sm:py-20 lg:px-16 lg:py-24 ${panel.surface}`}
          >
            <KanjiWatermark char={panel.watermark} className="-top-10 -right-8 text-indigo/5" />
            <div className="relative max-w-2xl">
              <div className="reveal-rise">
                <SectionKicker
                  accent={panel.copy.accent}
                  caption={panel.copy.caption}
                  tone="tinted"
                  size="lg"
                />
                <SectionHeading className="mt-4 sm:text-5xl">{panel.copy.title}</SectionHeading>
                <p className="mt-5 text-lg leading-relaxed text-ink">{panel.copy.lede}</p>
                <p className="mt-4 text-lg leading-relaxed text-ink-soft">{panel.note}</p>
              </div>
              <div className="reveal-stagger-2 mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {panel.documents.map((document) => (
                  <DocumentLink key={document.label} {...document} />
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>

    </>
  );
}
