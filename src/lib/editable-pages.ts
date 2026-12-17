import { PHOTO_SLOTS, type PhotoSlot } from "@/lib/photo-slots";
import { SITE_LINKS, type SiteLink } from "@/lib/site-links";
import {
  assertSiteTextRegistry,
  SITE_TEXT_PAGES,
  type SiteTextField,
} from "@/lib/site-text-fields";

const EDITABLE_PAGE_IDS = ["home", "about", "school", "events", "groups", "donate"] as const;

export type EditablePageId = (typeof EDITABLE_PAGE_IDS)[number];

export type ManagedElsewhere = {
  href: string;
  description: string;
  action: string;
};

export type PageList = {
  recordsLabel: string;
  addHref: string;
  addLabel: string;
  listHref: string;
  listLabel: string;
  description: string;
};

export type PageView = {
  id: string;
  label: string;
  href: string;
};

export type EditableSection = {
  id: string;
  label: string;
  anchor?: string;
  manage?: ManagedElsewhere;
  /** A PageView id; undefined means the page's first view. */
  view?: string;
  fields: SiteTextField[];
  links: SiteLink[];
  photos: PhotoSlot[];
};

export type EditablePage = {
  id: EditablePageId;
  label: string;
  href: string;
  views: PageView[];
  sections: EditableSection[];
  list?: PageList;
};

const PAGE_LABELS: Record<EditablePageId, string> = {
  home: "Home page",
  about: "About Us page",
  school: "Japanese School page",
  events: "Events page",
  groups: "Sports & Classes page",
  donate: "Donations page",
};

const PAGE_LISTS: Partial<Record<EditablePageId, PageList>> = {
  events: {
    recordsLabel: "Events",
    addHref: "/admin/events/new",
    addLabel: "Add an event",
    listHref: "/admin/events",
    listLabel: "See all events",
    description:
      "Drafts, past events and the order they appear in are kept in the full list of events.",
  },
  groups: {
    recordsLabel: "Sports & classes",
    addHref: "/admin/groups/new",
    addLabel: "Add a sport or class",
    listHref: "/admin/groups",
    listLabel: "See all sports & classes",
    description:
      "Groups that are hidden from the website, and the order they appear in, are changed in the full list.",
  },
};

type SectionSpec = {
  id: string;
  label: string;
  anchor?: string;
  manage?: ManagedElsewhere;
  view?: string;
};

const PAGE_VIEWS: Partial<Record<EditablePageId, PageView[]>> = {
  about: [
    { id: "about", label: "About Us", href: "/about" },
    { id: "documentary", label: "Documentary", href: "/documentary" },
    { id: "documentary-locked", label: "Documentary, before the passcode", href: "/documentary?preview=locked" },
  ],
  events: [
    { id: "upcoming", label: "Events", href: "/events" },
    { id: "calendar", label: "Calendar", href: "/calendar" },
    { id: "past", label: "Past events", href: "/events/past" },
  ],
};

// `anchor` must match an id on the public page; the page editor looks for a
// section's words only inside it.

const SECTION_ORDER: Record<EditablePageId, SectionSpec[]> = {
  home: [
    {
      id: "home-top",
      label: "Top of the page",
      manage: {
        href: "/admin/pages/events",
        description: "The events shown here come from the Events page, where you can add one or change its words.",
        action: "Open the Events page",
      },
    },
    { id: "home-japanese-school", label: "Japanese School", anchor: "school" },
    {
      id: "home-sports-clubs",
      label: "Sports, Clubs & Classes",
      anchor: "groups",
      manage: {
        href: "/admin/pages/groups",
        description:
          "The sports and classes shown here come from the Sports & Classes page, where you can add one or change its words.",
        action: "Open the Sports & Classes page",
      },
    },
    {
      id: "home-videos",
      label: "Videos",
      anchor: "videos",
      manage: {
        href: "/admin/videos",
        description: "The videos in this section come from a list of YouTube links.",
        action: "Change the videos",
      },
    },
    { id: "home-centennial", label: "100th anniversary", anchor: "anniversary" },
  ],
  about: [
    { id: "about-top", label: "Top of the page" },
    {
      id: "about-board",
      label: "Board of Directors",
      anchor: "board",
      manage: {
        href: "/admin/board",
        description: "The board section has its own editor, where you can change the names, photo and wording.",
        action: "Change the board section",
      },
    },
    {
      id: "about-documentary",
      label: "Documentary page",
      view: "documentary",
      manage: {
        href: "/admin/videos",
        description: "The film's YouTube link and the passcode viewers type.",
        action: "Change the film or passcode",
      },
    },
    { id: "about-documentary-locked", label: "Documentary page, before the passcode", view: "documentary-locked" },
  ],
  school: [
    { id: "school-top", label: "Top of the page" },
    {
      id: "school-classes",
      label: "Class descriptions",
      anchor: "classes",
      manage: {
        href: "/admin/levels",
        description:
          "Tap a class on the page to change it. To add, remove or reorder classes, use the list of class levels.",
        action: "Add, remove or reorder classes",
      },
    },
    {
      id: "school-year",
      label: "The school year",
      anchor: "year",
      manage: {
        href: "/admin/school-year",
        description: "The seasons and events of the school year come from their own list.",
        action: "Change the school year",
      },
    },
    { id: "school-tuition", label: "Tuition & dues", anchor: "tuition" },
    { id: "school-history", label: "History of the school", anchor: "history" },
    { id: "school-then-now", label: "Then & now", anchor: "then-now" },
    { id: "school-join", label: "Join us", anchor: "join" },
  ],
  events: [
    { id: "events-top", label: "Top of the page" },
    { id: "events-calendar", label: "Calendar page", view: "calendar" },
    { id: "events-archive", label: "Past events page", view: "past" },
  ],
  groups: [
    { id: "groups-top", label: "Top of the page" },
    { id: "groups-start", label: "Start a club", anchor: "start" },
  ],
  donate: [
    { id: "donate-top", label: "Top of the page" },
    { id: "donate-reasons", label: "Why we need your support", anchor: "reasons" },
    { id: "donate-mosaic", label: "A Century of Gathering", anchor: "mosaic" },
    {
      id: "donate-other",
      label: "More Ways to Give",
      anchor: "other-ways",
      manage: {
        href: "/admin/donations",
        description: "The online donation form, who receives Zelle payments, where to mail a check, and whether the matching gift note shows.",
        action: "Change donation details",
      },
    },
  ],
};

function fieldsFor(pageId: EditablePageId, sectionId: string): SiteTextField[] {
  const page = SITE_TEXT_PAGES.find((p) => p.id === pageId);
  return page?.sections.find((s) => s.id === sectionId)?.fields ?? [];
}

function linksFor(pageId: EditablePageId, sectionId: string): SiteLink[] {
  return SITE_LINKS.filter((link) => link.page === pageId && link.section === sectionId);
}

function photosFor(pageId: EditablePageId, sectionId: string): PhotoSlot[] {
  return PHOTO_SLOTS.filter((slot) => slot.page === pageId && slot.section === sectionId);
}

function hrefFor(pageId: EditablePageId): string {
  const page = SITE_TEXT_PAGES.find((p) => p.id === pageId);
  if (!page) throw new Error(`No href registered for editable page "${pageId}".`);
  return page.href;
}

export const EDITABLE_PAGES: EditablePage[] = EDITABLE_PAGE_IDS.map((pageId) => {
  const href = hrefFor(pageId);
  const views = PAGE_VIEWS[pageId] ?? [{ id: "main", label: PAGE_LABELS[pageId], href }];
  return {
    id: pageId,
    label: PAGE_LABELS[pageId],
    href,
    views,
    list: PAGE_LISTS[pageId],
    sections: SECTION_ORDER[pageId].map(({ id, label, anchor, manage, view }) => ({
      id,
      label,
      anchor,
      manage,
      view,
      fields: fieldsFor(pageId, id),
      links: linksFor(pageId, id),
      photos: photosFor(pageId, id),
    })),
  };
});

const PAGES_BY_ID = new Map<string, EditablePage>(EDITABLE_PAGES.map((page) => [page.id, page]));

export function editablePage(id: string): EditablePage | undefined {
  return PAGES_BY_ID.get(id);
}

export function assertEditablePagesRegistry(en: unknown): void {
  assertSiteTextRegistry(en);

  const pagesWithoutViews = EDITABLE_PAGES.filter((page) => page.views.length === 0).map(
    (page) => page.id
  );
  if (pagesWithoutViews.length > 0) {
    throw new Error(`These pages have no views declared: ${pagesWithoutViews.join(", ")}`);
  }

  const badViews = EDITABLE_PAGES.flatMap((page) => {
    const viewIds = new Set(page.views.map((view) => view.id));
    return page.sections
      .filter((section) => section.view !== undefined && !viewIds.has(section.view))
      .map((section) => `${page.id}:${section.id}`);
  });
  if (badViews.length > 0) {
    throw new Error(
      `These sections name a view their page doesn't have: ${badViews.join(", ")}`
    );
  }

  const emptySections = EDITABLE_PAGES.flatMap((page) =>
    page.sections
      .filter(
        (section) =>
          !section.manage &&
          section.fields.length === 0 &&
          section.links.length === 0 &&
          section.photos.length === 0
      )
      .map((section) => `${page.id}:${section.id}`)
  );
  if (emptySections.length > 0) {
    throw new Error(
      `The page-editors registry declares sections with nothing to edit: ${emptySections.join(", ")}`
    );
  }

  const declaredSectionsByPage = new Map(
    EDITABLE_PAGES.map((page) => [page.id, new Set(page.sections.map((s) => s.id))])
  );

  const badSlots = PHOTO_SLOTS.filter(
    (slot) => !declaredSectionsByPage.get(slot.page)?.has(slot.section)
  ).map((slot) => slot.id);
  if (badSlots.length > 0) {
    throw new Error(
      `These photo slots have a section not declared in the page editors' order: ${badSlots.join(", ")}`
    );
  }

  const badLinks = SITE_LINKS.filter(
    (link) => !declaredSectionsByPage.get(link.page)?.has(link.section)
  ).map((link) => link.id);
  if (badLinks.length > 0) {
    throw new Error(
      `These links have a section not declared in the page editors' order: ${badLinks.join(", ")}`
    );
  }

  const badTextSections = SITE_TEXT_PAGES.flatMap((page) => {
    const declared = declaredSectionsByPage.get(page.id);
    if (!declared) return [];
    return page.sections
      .filter((section) => !declared.has(section.id))
      .map((section) => `${page.id}:${section.id}`);
  });
  if (badTextSections.length > 0) {
    throw new Error(
      `These text sections have no home in the page editors' order: ${badTextSections.join(", ")}`
    );
  }
}
