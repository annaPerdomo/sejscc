@AGENTS.md

# Engineering standards for this codebase

This is a small nonprofit site maintained long-term by one person, with the
expectation that someone else may eventually pick it up. Every change should
read like it was written by a senior engineer who expects to hand the
codebase off: clear, boring, and consistent — not clever.

## Comments

Do not leave comments unless they are absolutely necessary to understand the
code — e.g. a non-obvious workaround, a constraint imposed by an external
system, or something that would otherwise cause a future edit to reintroduce
a bug. Never comment on what code does; make the code self-explanatory
through naming and structure instead. When in doubt, leave it out.

## Styling: one theme, no one-offs

All design tokens live in `@theme` in [globals.css](src/app/globals.css)
(text and line colors: `ink`, `ink-deep`, `ink-soft`, `stone`, `line`, `navy`,
`indigo`, `indigo-deep`, `sky`, `magenta`, `magenta-deep`, `blossom`, `gold`,
`sand`; surface colors, for backgrounds only: `paper`, `mist`, `cloud`,
`cream`, `azure`, `celadon`, `peach`, `lilac`, `butter`; aspect ratios: `aspect-flyer` (flyers),
`aspect-card` (card media), `aspect-photo`, `aspect-band`; widths: `max-w-wide`
(the event rows, wider than the `max-w-6xl` the rest of a section sits in);
heights: `min-h-page-hero` (a page's opening photo, the screen below the
header; `min-h-page-hero-short` is a three-quarter-height sample on the
Sports & Classes page for the board to compare), `h-stack-panel` (a sticky panel in a stack) and `min-h-year-photo` (the
school-year photo, short enough to share a screen with its caption);
spacing: `pb-safe-bottom` (a bar pinned to the viewport's bottom edge,
clear of iOS's home indicator); container breakpoints: `@volunteer-sm` /
`@volunteer-lg` (the board & volunteers section lays out by its own width,
so the admin preview matches the home page);
screen-height variants: `tall:` / `taller:` (48rem / 56rem high, for
fitting a one-screen hero to the screen it's on);
vertical Japanese text: `writing-vertical` (and `writing-horizontal` to lay it flat on phones);
fonts: `font-sans` (Zen Maru Gothic, body copy), `font-display` (Jost,
headings and UI labels),
`font-accent` (Shippori Mincho, Japanese kicker text)). Every component must
be built from these tokens via Tailwind utility classes.

- Text colors must meet WCAG AA (4.5:1 for body copy, 3:1 for large text)
  against the background they sit on. `sky` and `blossom` are the two
  readable text colors on `navy`; `indigo`, `magenta` and `gold` are not —
  use them for fills and rules there, never for words. On `paper` and `mist`,
  `stone` is the lightest color still safe for body copy; on the tinted
  surfaces (`azure`, `celadon`, `peach`, `lilac`, `butter`, `cream`) it falls below AA,
  so use `ink-soft` or `ink` there — that's what `SectionKicker`'s `tinted`
  kicker tone is for. `sand` is a light stroke color for decoration on
  dark surfaces only; `ink-deep` is darker than `navy` and takes the same
  text colors.
- A background that washes over `navy` eats the headroom `sky` text depends
  on: `sky` clears 4.5:1 on flat `navy` by a margin of roughly 0.03 relative
  luminance, so a light wash of about 10% drops it below AA. The composed
  backgrounds that sit under text (`section-navy-scene`, the `seigaiha-rings`
  textures) are tuned against that ceiling — re-check the darkest text on
  them, at mobile widths, before lightening any layer.
- Jost carries no CJK glyphs, so `font-display` falls back to Zen Maru
  Gothic for Japanese. Never add a font stack without a Japanese face in it.
- Never introduce a raw hex value, arbitrary Tailwind value (`text-[#...]`,
  `w-[13px]`), or a one-off inline style. If a design need isn't covered by
  an existing token, add the token to `@theme` first, then use it — don't
  hardcode around it.
- Don't fork spacing/radius/shadow scales per component. Reuse Tailwind's
  default scale everywhere so spacing stays consistent across the site.
- Use `overflow-clip`, not `overflow-hidden`, to clip decoration on a section.
  `overflow-hidden` makes the element a scroll container, and `reveal-rise`'s
  `view()` timeline binds to the nearest ancestor scroll container — an
  unscrollable one leaves the animation inert on everything inside.
- Recurring UI patterns (card, button, form field, badge) belong in
  [src/components/](src/components/) as shared components, not copy-pasted
  className strings. If you're styling the same combination of utilities in
  a second place, extract it.
- Shared visual treatments that aren't components in their own right live as
  classes in `@layer components` in [globals.css](src/app/globals.css):
  `surface-card` (plus `surface-card-link` for a clickable card),
  `button-primary`, `button-donate`, `photo-frame` (how a photo sits in its
  spot: the point kept in view and the zoom, plus `photo-frame-whole` when the
  admin chose to show the whole picture instead of filling the spot, which
  mounts it like a print with a cream border and a gold rule),
  `hero-slide` (a photo at the top of a page, with its `hero-slide-box` and
  `hero-slide-wash`; from 64rem up a whole one stands in a frame beside the
  hero's words, and `--photo-size` grows it from there to the full hero, its
  own wash dimming whatever part reaches under the words; the admin can move
  that wash's edge per photo with `--photo-wash`, never left of the words),
  `flyer-mount` (a flyer, or the donation form, on a cream
  board with gold rules; pair it with the gold rings), `asanoha-frame` (a
  navy band of gold hemp-leaf lattice around the featured group photo),
  `school-plaque` (a cream name board set in vertical Japanese, like a
  school's gate sign), `kanji-box` (a kanji-practice square with dashed
  centre guides), `byobu-frame` (a folding-screen mount: lacquer rails,
  metal corner caps and a band of gold leaf, around the school
  slideshow), `kakejiku` (a hanging scroll: silk mount, top rod and
  gold-capped roller; its image sits in a `kakejiku-panel`), `emaki` (a picture scroll: the 100th anniversary photos on a silk band
  across a dark stage that pins and pans right to left as the reader
  scrolls down, or a strip to swipe without scroll-driven animation; its
  parts are `emaki-stage`, `emaki-track`, `emaki-band`, `emaki-strip`,
  `emaki-photo` and `emaki-progress`, and it always carries
  a skip link past itself in each direction),
  `calendar-menu` (a
  `<details>` disclosure styled as a button), `date-page` (a tear-off day
  calendar page; its band is `date-page-month`, and it is decorative, so the
  date must also be in words), `paper-sheet` (a document with a folded
  corner; its clip-path also clips shadows and focus rings, so those go on a
  wrapper), `envelope` (the front of an envelope addressed for check-by-mail gifts) with its
  perforated `postage-stamp`, `then-now` / `then-now-stage` /
  `then-now-frame` / `then-now-reveal` / `then-now-edge` (two photos of the
  same place, pinned while today's wipes across the old one; without
  scroll-driven animation they simply stack), `seigaiha-rings` (with
  `seigaiha-rings-sky`, `seigaiha-rings-gold`, and
  `seigaiha-rings-fade` for a section whose texture would otherwise start as a
  hard line under the divider above it),
  `reveal-rise` / `reveal-bloom` / `reveal-swing-left` / `reveal-swing-right`
  (plus `reveal-stagger` on a grid to cascade its columns — the cascade
  repeats with the column count, so a grid that isn't two-then-four across
  takes the variant naming its own columns: `reveal-stagger-2`,
  `reveal-stagger-3`, `reveal-stagger-2-3`, `reveal-stagger-3-5`,
  `reveal-stagger-4-7`), `reveal-rule`,
  `reveal-rail`, `reveal-pop`, `reveal-turn`, `timeline-fill` (a rail
  that fills to the middle of the screen as the reader scrolls),
  `timeline-dot` / `timeline-tick` (a point on that rail and the tick
  that draws out from it to its year),
  `ink-bleed` (a year that sharpens out of a blur), `parallax-drift` (a backdrop that moves
  slower than the page; it needs 4rem of overhang top and bottom),
  `photo-develop` (a photo warming from black-and-white to color as it
  scrolls in), `watermark-drift`,
  `sent-badge` / `sent-burst` / `sent-plane` (the admin's "message sent"
  celebration: a paper plane loops off its badge and lands in a ring and a
  burst of confetti),
  `ken-burns-in` / `ken-burns-out`, `enter-rise` / `enter-stagger` /
  `enter-fade` / `enter-rule` / `menu-drop`, `hero-intro-photo` /
  `hero-intro-scrim` / `hero-intro` / `hero-intro-follow` (a hero's staged
  opening on desktop: the photo alone, then its scrim fills in, then the
  heading, then what follows it), `hero-drift` (held with `hero-drift-paused`), `link-arrow`,
  `tab-progress` (with a per-strip duration
  class, `groups-progress`, `school-progress`, `photo-hero-progress`, `year-progress`, and
  `tab-progress-paused` to
  hold the strip while keyboard focus is inside it; the
  strip advances on the bar's `animationend`, so the CSS duration is the
  rotation interval),
  `card-stretch`,
  `preview-static` (holds every scroll-driven
  animation at its end state inside the admin's inert live preview, which has
  no scroll timeline to drive them), `inline-edit-target` / `inline-edit-chip` /
  `inline-edit-field` (click-to-edit text on the admin canvas: the button that
  inherits the page's typography, its "Change" chip, and the textarea that
  replaces it), `admin-disclosure` (a `<details>` in the admin whose summary
  draws a chevron that turns when open instead of the browser's triangle), `edit-dialog` (a native `<dialog>` that is a full-screen sheet
  on phones and a centred panel from 40rem), `page-editor` (the admin's full-screen
  `<dialog>` that shows a public page to change in place; the elements it
  can change carry a `data-page-edit` attribute, outlined in pink, and every
  photo on screen gets a `page-edit-photo-button` in its corner, floated in a
  `page-edit-photo-layer`; while a photo is being moved or zoomed on the page
  itself, the page root carries `data-page-edit-hold`, which hides the
  outlines, the buttons and the site's own sticky header (`site-header`),
  holds every rotation, and the editor drops its own header and language
  bar too, so the photo gets the whole screen; the frame being changed
  is outlined by `page-edit-framing-box`), `photo-viewer` (a full-screen
  dark `<dialog>` for zooming into a photo), `crop-box` (the crop tool's box: a white outline and a dim wash over
  everything outside it, clipped by a wrapper), and the
  `section-wash-*` backgrounds, and the three dark
  scenes, `section-navy-scene`, `section-midnight-scene` (ink-deep, for the
  school) and `section-plum-scene` (magenta-deep into ink-deep under a gold asanoha
  lattice, for the videos), so no
  two dark sections on a page share a tone. Extend one of these rather than restyling a card or button
  inline, and build them from tokens — use `--alpha(var(--color-x) / 20%)`
  for a tint instead of writing the color out again.
- Motion comes in two families. The `reveal-*` classes are scroll-driven
  (`animation-timeline: view()`) and do nothing for content that is already
  on screen when the page opens, so heroes, menus and tab panels use the
  time-based `enter-rise` / `enter-stagger` / `enter-fade`
  entrances instead. Every animation sits behind
  `prefers-reduced-motion: no-preference`; keep new ones there too. Hover
  transforms (a card that lifts, tilts or zooms) are motion as well, and a
  blanket `prefers-reduced-motion: reduce` rule at the end of the file cuts
  every transition to an instant state change — don't reach for a
  transition duration that has to survive that.
- Never nest one `enter-stagger` inside another. The inner grid is itself a
  delayed child, so its own children animate while the parent still sits at
  `opacity: 0` and the cascade is over before anyone sees it.
- A card whose whole surface should be clickable puts `card-stretch` on its
  primary link inside a `relative surface-card`, rather than wrapping the
  card in an anchor — that keeps a second link (a sign-up button) legal,
  since anchors can't nest. Its `::after` sits at `z-index: 1`, so anything
  that must stay clickable or paint above the overlay needs a higher stacking
  position; the card's focus ring is drawn by `surface-card-link:has(...)`,
  so a stretched link must live inside a `surface-card-link` to be visibly
  focusable.
- Section edges are straight. Where two sections meet with a seam, put
  [SectionDivider](src/components/section-divider.tsx) between them as a
  sibling (a gold-edged navy ribbon with a medallion): it straddles the
  join, so it can't live inside a section that clips its overflow. The crest
  medallion closes every page's opening hero; the seams below it vary the
  ornament (`seigaiha`, `blossom`, `asanoha`) and alternate `align`, so no two
  in a row look the same.
- Anything that auto-advances on a timer (carousel, spotlight) needs a
  visible pause control — WCAG 2.2.2 is a Level A criterion. Build it on
  `useRotation()` in [carousel-hooks](src/components/carousel-hooks.ts) with
  `RotationProgress` (or `CarouselDots`) and the shared
  [carousel-play-toggle](src/components/carousel-play-toggle.tsx), so every
  rotation behaves the same: picking a slide jumps to it and restarts the
  interval, only keyboard focus, being off screen and the hook's `held`
  option (for a carousel's own reasons, like an open menu) hold it, and
  `prefers-reduced-motion` turns it off. Don't pause on hover — a mouse
  resting on a full-screen hero, or a tap on a phone, holds it indefinitely.

## Built for a non-technical admin

Board members with no technical background maintain this site through
`/admin`. Any content that a board member might reasonably want to change —
event details, flyers, group descriptions, page copy — must flow through the
database and the admin dashboard, never be hardcoded in a page or component.
When adding a content type:

- Model it in [src/db/schema.ts](src/db/schema.ts) and give it a real admin
  form under `src/app/admin/(dashboard)/`, following the pattern already
  established for events (list page, create/edit form, delete action,
  server actions in `actions.ts`).
- Design the admin form for someone who has never used a CMS: plain labels,
  inline validation with clear error messages, and no jargon. Prefer a small
  number of well-labeled fields over flexible-but-confusing ones (e.g. a
  structured date/time picker over a raw datetime string).
- Keep public-site components dumb: they render whatever the database gives
  them. Business logic and validation live in the admin/server layer, not
  scattered across display components.
- Every word and photo on an editable page must be changeable by tapping it
  in the admin's page view (`/admin/pages/<page>`). Dictionary words are
  found there on their own. Text that comes from the database needs a
  `data-edit-record="<kind>:<id>:<field>"` attribute on the element that
  shows it, plus a matching entry in
  [record-items.ts](<src/app/admin/(dashboard)/pages/[page]/record-items.ts>);
  forgetting either leaves that text without a pink outline.

## Accessibility

Every page must be usable with a keyboard and a screen reader, not just a
mouse:

- Use semantic HTML (`nav`, `main`, `button`, `label`, heading levels in
  order) before reaching for ARIA.
- Every image, including flyers and uploaded photos, needs meaningful `alt`
  text; decorative images get `alt=""`.
- Every form input has a visible, associated `label`. Error and success
  states are announced, not conveyed by color alone.
- Interactive elements have visible focus states and a large enough tap
  target for touch. Color choices from the theme must meet WCAG AA contrast
  for text.

## Mobile

Board members and site visitors will primarily be on phones. Build mobile
layout first, then extend up with Tailwind's responsive prefixes — don't
design for desktop and shrink it down. Check real breakpoints (small phone,
large phone, tablet, desktop) for every new page or component before
considering it done, including admin forms.

## Security

This app runs unsupervised for years, holds a login-gated admin area, and
accepts file uploads from users — treat every input as hostile until proven
otherwise.

- Every server action and route handler that reads or mutates data must
  check the session itself (see `requireUser()` in
  [events/actions.ts](<src/app/admin/(dashboard)/events/actions.ts>) and the
  `onBeforeGenerateToken` check in
  [upload/route.ts](src/app/api/upload/route.ts)). Never rely solely on a
  layout or middleware guard to protect a mutation — pages get restructured
  and guards get missed; the action itself is the last line of defense.
- Validate and sanitize on the server, not just in the form — client-side
  checks are a UX nicety, not a security boundary.
- New upload types follow the existing pattern: an explicit
  `allowedContentTypes` allow-list and `maximumSizeInBytes` ceiling, never an
  unrestricted accept-anything endpoint.
- All Drizzle queries go through its query builder (as they do today) so
  values are always parameterized — never build SQL with string
  interpolation.
- Secrets live only in environment variables, documented in
  [.env.example](.env.example) with no real values. Never commit `.env*`,
  log a secret, or echo one into an error message shown to a user.
- Errors shown to admins should be a plain, actionable sentence (board
  members won't read a stack trace); errors on the public site must never
  leak internals — catch and translate before rendering.

## Type safety

`strict` mode is on in [tsconfig.json](tsconfig.json) — keep it that way.
Let types flow from their source of truth (Drizzle's inferred row types from
`schema.ts`, `next-auth`'s augmented `Session`) instead of hand-duplicating
shape definitions that can drift. Avoid `any` and `as` casts; if a cast
feels necessary, it usually means a type is missing upstream. A change isn't
done until `npm run lint` and a TypeScript check are clean.

## Database changes

Schema changes are currently applied with `npx drizzle-kit push`, which is
fine pre-launch. Once this is serving real board/community data in
production, prefer `drizzle-kit generate` + a reviewed migration over `push`
for anything destructive (dropping/renaming a column, changing a type) —
`push` has no history and no dry-run. Always read the SQL diff before
applying a schema change against production data.

## Internationalization

The public site is English only for now. The center asked for the Japanese
pages to come down, so `publishedLocales` in [i18n.ts](src/lib/i18n.ts) lists
just `en`: the proxy sends every `/ja` address to its English page, the
language toggle is gone, and the admin shows no Japanese switch, Japanese
inputs or review step and never calls the translator. The Japanese words on
the English pages (kickers, kanji, name plaques) are decoration and stay.

Nothing Japanese was deleted. `ja.json`, the `*Ja` columns and the stored
Japanese text are all still there, and adding `"ja"` back to
`publishedLocales` turns the pages, the toggle and the admin's Japanese
tools on again. Japanese saved before the switch can be out of date: while
it is off, changing a sentence's English clears that sentence's Japanese, so
it falls back to English until it is rewritten.

So keep the code bilingual. Every user-facing string on the public site is
still read through [getDictionary()](src/lib/dictionaries.ts) and must be
added to both `en.json` and `ja.json` in
[src/dictionaries/](src/dictionaries/) — never hardcode English text in a
component. A string in one language file and not the other is a bug. Wrap
anything in the admin that exists only for Japanese in `JapaneseOnly`
([admin-field.tsx](src/components/admin/admin-field.tsx)) or check
`japaneseEnabled`.

## Dependencies

This project is maintained by one person for the long haul, so every
dependency added is a dependency someone has to keep patched and upgraded
for years. Before adding a package, check whether Next.js, React, or an
existing dependency already covers the need. Prefer the smaller, more
narrowly-scoped library when a choice exists, and avoid adding a dependency
for something that's a few lines of code to write directly.
