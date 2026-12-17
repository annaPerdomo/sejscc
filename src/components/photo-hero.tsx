"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { useMountedAround, useRotation, useShowPhotoOnRequest } from "@/components/carousel-hooks";
import { CarouselDots } from "@/components/carousel-dots";
import { CarouselPlayToggle } from "@/components/carousel-play-toggle";
import { HeroTitle } from "@/components/hero-title";
import { PhotoFrame } from "@/components/photo-frame";
import {
  DEFAULT_FRAMING,
  HERO_WORDS_ATTRIBUTE,
  PHOTO_SLIDE_ATTRIBUTE,
  ROOT_PX,
  PHOTO_WASH_ATTRIBUTE,
  slideSizeStyle,
  type PhotoFraming,
} from "@/lib/photo-framing";
import { SectionKicker } from "@/components/section-kicker";
import { SectionDivider } from "@/components/section-divider";

export type HeroPhoto = {
  src: string | StaticImageData;
  alt: string;
  framing?: PhotoFraming;
};

// How far the words reach from the left edge of `content`, in rem at a 16px
// root: a moved shade is held to this on every screen, whatever the words say.
function wordsEnd(words: HTMLElement, content: HTMLElement): number {
  const range = document.createRange();
  const walker = document.createTreeWalker(words, NodeFilter.SHOW_TEXT);
  let right = 0;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) right = Math.max(right, rect.right);
  }
  return Math.max(0, right - content.getBoundingClientRect().left) / ROOT_PX;
}

type RotationLabels = {
  pause: string;
  play: string;
  list: string;
  /** Template with `{n}` and `{total}` placeholders. */
  photo: string;
};

function HeroPhotoFrame({
  framing,
  beside,
  aboveRow,
  shown = true,
  children,
}: {
  framing?: PhotoFraming;
  beside: boolean;
  aboveRow: boolean;
  shown?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      {...{ [PHOTO_SLIDE_ATTRIBUTE]: framing?.fit ?? "fill" }}
      {...(framing?.wash ? { [PHOTO_WASH_ATTRIBUTE]: "" } : {})}
      style={slideSizeStyle(framing)}
      className={`hero-slide ${beside ? "hero-slide-beside" : ""} ${aboveRow ? "hero-slide-above-row" : ""} ${
        shown ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="hero-slide-box">
        <PhotoFrame framing={framing ?? DEFAULT_FRAMING}>{children}</PhotoFrame>
      </div>
      <div aria-hidden="true" className="hero-slide-wash" />
    </div>
  );
}

// Darkening the wash is safe; thinning it drops the sky title line and the
// white lede under AA where the photo is brightest.
export function PhotoHero({
  photo,
  photoAlt,
  photoFraming,
  photos,
  rotationLabels,
  accent,
  caption,
  titleLine1,
  titleLine2,
  lede,
  eyebrow,
  actions,
  aside,
  asideAt = "end",
  below,
  short = false,
  children,
}: {
  photo: string | StaticImageData;
  /** Empty when the photo is only a backdrop. */
  photoAlt: string;
  photoFraming?: PhotoFraming;
  photos?: HeroPhoto[];
  /** Without these, `photos` never rotates. */
  rotationLabels?: RotationLabels;
  accent: string;
  caption: string;
  titleLine1: string;
  titleLine2?: string;
  lede?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  asideAt?: "start" | "end";
  below?: ReactNode;
  short?: boolean;
  children?: ReactNode;
}) {
  const asideAtStart = aside && asideAt === "start";
  const asideAtEnd = aside && asideAt === "end";

  const isRotating = Boolean(photos && photos.length > 1 && rotationLabels);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const content = contentRef.current;
    const words = wordsRef.current;
    if (!stage || !content || !words) return;
    const measure = () => {
      const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || ROOT_PX;
      stage.style.setProperty("--hero-words-end", `${(wordsEnd(words, content) * ROOT_PX) / rootPx}rem`);
      stage.setAttribute(HERO_WORDS_ATTRIBUTE, "");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(words);
    observer.observe(content);
    void document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, []);
  const rotation = useRotation({
    count: isRotating && photos ? photos.length : 1,
    viewRef: sectionRef,
  });
  const { active } = rotation;
  useShowPhotoOnRequest(
    isRotating && photos ? photos.map((item) => (typeof item.src === "string" ? item.src : item.src.src)) : [],
    rotation.show
  );
  const mounted = useMountedAround(active, photos?.length ?? 1);

  const showsWholePhoto =
    isRotating && photos
      ? photos.some((item) => item.framing?.fit === "whole")
      : photoFraming?.fit === "whole";
  const photoBeside = showsWholePhoto && !asideAtEnd;
  const frameProps = { beside: !asideAtEnd, aboveRow: Boolean(below) };

  const text = (
    <div
      ref={wordsRef}
      className={`enter-stagger ${
        asideAtEnd
          ? "lg:col-span-7"
          : asideAtStart
            ? `max-w-3xl ${photoBeside ? "lg:max-w-md xl:max-w-xl" : "lg:max-w-xl xl:max-w-2xl"}`
            : `max-w-3xl ${photoBeside ? "lg:max-w-md xl:max-w-xl" : ""}`
      }`}
    >
      {eyebrow && <div className="mb-6">{eyebrow}</div>}
      <SectionKicker
        accent={accent}
        caption={caption}
        tone="photo"
        size="lg"
        entrance="load"
      />
      <HeroTitle line1={titleLine1} line2={titleLine2} />
      {lede && (
        <div className="mt-7 max-w-2xl text-lg leading-relaxed text-white/90 sm:text-xl">
          {lede}
        </div>
      )}
      {actions && (
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          {actions}
        </div>
      )}
      {children}
      {isRotating && photos && rotationLabels && (
        <div className="mt-9 flex items-center gap-4">
          <CarouselDots
            count={photos.length}
            active={active}
            rotation={rotation}
            intervalClassName="photo-hero-progress"
            onShow={rotation.show}
            ariaLabel={rotationLabels.list}
            itemAriaLabel={(i) =>
              rotationLabels.photo
                .replace("{n}", String(i + 1))
                .replace("{total}", String(photos.length))
            }
            className="w-56 sm:w-72"
          />
          {rotation.canRotate && (
            <CarouselPlayToggle
              stopped={rotation.stopped}
              onToggle={rotation.toggle}
              pauseLabel={rotationLabels.pause}
              playLabel={rotationLabels.play}
              className="h-10 w-10 shrink-0 border-white/50 bg-transparent text-white hover:bg-white hover:text-navy"
            />
          )}
        </div>
      )}
    </div>
  );

  const belowRow = below && <div className="enter-rise lg:col-span-12">{below}</div>;

  return (
    <>
      <section
        ref={sectionRef}
        {...rotation.focusProps}
        className="relative isolate overflow-clip bg-ink-deep text-white"
      >
        <div
          ref={stageRef}
          className="absolute inset-x-0 top-0 -z-10 h-64 overflow-clip sm:h-96 lg:inset-y-0 lg:h-auto"
        >
          {isRotating && photos ? (
            photos.map((item, i) =>
              mounted.includes(i) ? (
                <HeroPhotoFrame
                  key={typeof item.src === "string" ? item.src : i}
                  framing={item.framing}
                  shown={i === active}
                  {...frameProps}
                >
                  <Image
                    src={item.src}
                    alt={i === active ? item.alt : ""}
                    fill
                    preload={i === 0}
                    fetchPriority={i === 0 ? "high" : undefined}
                    sizes="100vw"
                    className={`object-cover ${i === 0 ? "hero-intro-photo" : ""}`}
                  />
                </HeroPhotoFrame>
              ) : null,
            )
          ) : (
            <HeroPhotoFrame framing={photoFraming} {...frameProps}>
              <Image
                src={photo}
                alt={photoAlt}
                fill
                preload
                fetchPriority="high"
                sizes="100vw"
                className="hero-intro-photo object-cover"
              />
            </HeroPhotoFrame>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-transparent from-60% to-ink-deep lg:bg-gradient-to-r lg:from-ink-deep/95 lg:from-0% lg:via-navy/90 lg:via-50% lg:to-navy/10 lg:to-85%"
          />
          {/* A row laid along the bottom runs out past the side wash, so the
              bottom one rises to cover it. */}
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 bottom-0 hidden bg-gradient-to-t lg:block from-ink-deep to-transparent ${
              below ? "h-120 via-ink-deep/90 via-60%" : "h-56 via-ink-deep/70"
            }`}
          />
        </div>

        <div
          ref={contentRef}
          className={`relative mx-auto flex max-w-wide flex-col justify-center gap-12 px-5 pt-72 pb-16 sm:px-10 sm:pt-104 sm:pb-20 lg:pt-18 ${short ? "lg:min-h-page-hero-short" : "lg:min-h-page-hero"} lg:px-16 ${asideAtEnd ? "lg:grid lg:grid-cols-12 lg:items-center lg:gap-10" : ""}`}
        >
          {asideAtStart ? (
            <div className="lg:-ml-8 lg:flex lg:items-start lg:gap-20">
              <div className="enter-rise">{aside}</div>
              <div className="flex flex-col gap-12 lg:flex-1">
                {text}
                {belowRow}
              </div>
            </div>
          ) : (
            <>
              {text}
              {asideAtEnd && <div className="enter-rise lg:col-span-5">{aside}</div>}
              {belowRow}
            </>
          )}
        </div>
      </section>
      <SectionDivider ornament="crest" />
    </>
  );
}
