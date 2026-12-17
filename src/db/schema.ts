import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";
// Relative, not "@/": drizzle-kit loads this file outside Next's path aliases.
import { CENTER_ADDRESS } from "../lib/center";
import { FLYER_LAYOUTS } from "../lib/flyer-layouts";
import { PHOTO_FITS } from "../lib/photo-framing";

// The four tables below are shaped by @auth/drizzle-adapter, not by us.
export const users = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique().notNull(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  role: text("role", { enum: ["owner", "admin", "editor"] })
    .notNull()
    .default("editor"),
});

export type UserRole = (typeof users.$inferSelect)["role"];

export const accounts = pgTable(
  "account",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
);

export const sessions = pgTable("session", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_token",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })]
);

// Gates magic links: see the signIn callback in src/auth.ts.
export const allowedEmails = pgTable("allowed_email", {
  email: text("email").primaryKey(),
  addedAt: timestamp("added_at", { mode: "date" }).notNull().defaultNow(),
});

export const eventRepeats = ["none", "weekly", "biweekly", "monthly"] as const;

export const events = pgTable("event", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  slug: text("slug").unique().notNull(),
  title: text("title").notNull(),
  description: text("description"),
  flyerUrl: text("flyer_url"), // image rendered on the site
  flyerDownloadUrl: text("flyer_download_url"), // original printable PDF/image
  flyerArtUrl: text("flyer_art_url"),
  flyerLayout: text("flyer_layout", { enum: FLYER_LAYOUTS }),
  flyerWordsX: integer("flyer_words_x"),
  flyerWordsY: integer("flyer_words_y"),
  signupUrl: text("signup_url"),
  startAt: timestamp("start_at", { mode: "date", withTimezone: true }),
  endAt: timestamp("end_at", { mode: "date", withTimezone: true }),
  // startAt is the first date of the series; monthly repeats keep its weekday
  // and its position in the month. See src/lib/recurrence.ts.
  repeat: text("repeat", { enum: eventRepeats }).notNull().default("none"),
  repeatUntil: timestamp("repeat_until", { mode: "date", withTimezone: true }),
  location: text("location").default(CENTER_ADDRESS),
  status: text("status", { enum: ["draft", "published", "archived"] })
    .notNull()
    .default("draft"),
  createdById: text("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const flyerArtDrafts = pgTable("flyer_art_draft", {
  url: text("url").primaryKey(),
  createdById: text("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export const japaneseDrafts = pgTable("japanese_draft", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export type EventRepeat = (typeof events.$inferSelect)["repeat"];

export const weekDays = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
] as const;

// Community organizations that use the center (judo, basketball, the gakuen).
export const groups = pgTable("group", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  slug: text("slug").unique().notNull(),
  name: text("name").notNull(),
  nameJa: text("name_ja"),
  description: text("description"),
  imageUrl: text("image_url"),
  imageIsLogo: boolean("image_is_logo").notNull().default(false),
  photoUrls: text("photo_urls").array().notNull().default([]),
  websiteUrl: text("website_url"),
  contactEmail: text("contact_email"),
  meetingSchedule: text("meeting_schedule"),
  room: text("room"),
  meetingDays: text("meeting_days", { enum: weekDays }).array().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  status: text("status", { enum: ["meeting", "paused", "cancelled"] })
    .notNull()
    .default("meeting"),
});

export type GroupStatus = (typeof groups.$inferSelect)["status"];
export type WeekDay = (typeof weekDays)[number];

export const SITE_SETTINGS_ID = "site";

export const siteSettings = pgTable("site_setting", {
  id: text("id").primaryKey().default(SITE_SETTINGS_ID),
  accessRequestEmail: text("access_request_email"),
  aboutVideoUrls: text("about_video_urls").array().notNull().default([]),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  zelleRecipient: text("zelle_recipient"),
  checkPayee: text("check_payee"),
  checkAddress: text("check_address"),
  donateFormUrl: text("donate_form_url"),
  showMatchingSponsorship: boolean("show_matching_sponsorship").notNull().default(false),
  youthRegistrationUrl: text("youth_registration_url"),
  adultRegistrationUrl: text("adult_registration_url"),
  announcementText: text("announcement_text"),
  announcementTextJa: text("announcement_text_ja"),
  announcementUrl: text("announcement_url"),
  announcementLinkLabel: text("announcement_link_label"),
  announcementUntil: timestamp("announcement_until", { mode: "date" }),
  boardCalendarAddress: text("board_calendar_address"),
  documentaryVideoUrl: text("documentary_video_url"),
  documentaryPasscode: text("documentary_passcode"),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const VOLUNTEER_SECTION_ID = "home";

export const volunteerSection = pgTable("volunteer_section", {
  id: text("id").primaryKey().default(VOLUNTEER_SECTION_ID),
  title: text("title").notNull(),
  titleJa: text("title_ja"),
  intro: text("intro").notNull(),
  introJa: text("intro_ja"),
  photoUrl: text("photo_url"),
  photoAlt: text("photo_alt").notNull(),
  photoAltJa: text("photo_alt_ja"),
  volunteersNote: text("volunteers_note").notNull(),
  volunteersNoteJa: text("volunteers_note_ja"),
  contactNote: text("contact_note").notNull(),
  contactNoteJa: text("contact_note_ja"),
  contactLinkLabel: text("contact_link_label").notNull(),
  contactLinkLabelJa: text("contact_link_label_ja"),
  contactLinkUrl: text("contact_link_url"),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type VolunteerSectionRow = typeof volunteerSection.$inferSelect;

export const boardMembers = pgTable("board_member", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  nameJa: text("name_ja"),
  role: text("role"),
  roleJa: text("role_ja"),
  photoUrl: text("photo_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  visible: boolean("visible").notNull().default(true),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type BoardMember = typeof boardMembers.$inferSelect;

export const siteText = pgTable("site_text", {
  path: text("path").primaryKey(),
  en: text("en"),
  ja: text("ja"),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const schoolLevelStatuses = ["open", "unavailable"] as const;

export const schoolLevels = pgTable("school_level", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  sortOrder: integer("sort_order").notNull().default(0),
  name: text("name").notNull(),
  nameJa: text("name_ja"),
  kanji: text("kanji"),
  summary: text("summary").notNull(),
  summaryJa: text("summary_ja"),
  status: text("status", { enum: schoolLevelStatuses }).notNull().default("open"),
  description: text("description").notNull(),
  descriptionJa: text("description_ja"),
  points: text("points").array().notNull().default([]),
  pointsJa: text("points_ja").array().notNull().default([]),
  photoUrl: text("photo_url"),
  photoAlt: text("photo_alt").notNull().default(""),
  photoAltJa: text("photo_alt_ja"),
  visible: boolean("visible").notNull().default(true),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type SchoolLevel = typeof schoolLevels.$inferSelect;
export type SchoolLevelStatus = (typeof schoolLevelStatuses)[number];

export const schoolYearEvents = pgTable("school_year_event", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  key: text("key").notNull().unique(),
  month: integer("month").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  title: text("title").notNull(),
  titleJa: text("title_ja"),
  label: text("label").notNull(),
  labelJa: text("label_ja"),
  when: text("when").notNull(),
  whenJa: text("when_ja"),
  description: text("description").notNull(),
  descriptionJa: text("description_ja"),
  termJa: text("term_ja").notNull(),
  gloss: text("gloss").notNull(),
  glossJa: text("gloss_ja"),
  abbr: text("abbr").notNull(),
  abbrJa: text("abbr_ja"),
  photoUrl: text("photo_url"),
  photoAlt: text("photo_alt").notNull().default(""),
  photoAltJa: text("photo_alt_ja"),
  visible: boolean("visible").notNull().default(true),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type SchoolYearEvent = typeof schoolYearEvents.$inferSelect;

export const sitePhotos = pgTable("site_photo", {
  slot: text("slot").primaryKey(),
  url: text("url").notNull(),
  alt: text("alt").notNull(),
  altJa: text("alt_ja"),
  width: integer("width"),
  height: integer("height"),
  // Percent across and down of the point kept in view, and the zoom as a percent.
  focusX: integer("focus_x"),
  focusY: integer("focus_y"),
  zoom: integer("zoom"),
  // Null fills the spot, cropping what doesn't fit.
  fit: text("fit", { enum: PHOTO_FITS }),
  // Percent a whole hero photo has grown from its frame to the hero's full width.
  size: integer("size"),
  // Where the hero's blue shade stops over that photo; null leaves it to the design.
  wash: integer("wash"),
  cropSource: text("crop_source"),
  cropLeft: integer("crop_left"),
  cropTop: integer("crop_top"),
  cropWidth: integer("crop_width"),
  cropHeight: integer("crop_height"),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const changeActions = ["added", "changed", "removed", "reordered"] as const;

// Who and when are copied, not referenced: removing a volunteer keeps their history.
export const changeLog = pgTable(
  "change_log",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    changedAt: timestamp("changed_at", { mode: "date" }).notNull().defaultNow(),
    editorEmail: text("editor_email"),
    editorName: text("editor_name"),
    kind: text("kind").notNull(),
    recordId: text("record_id").notNull(),
    label: text("label").notNull(),
    action: text("action", { enum: changeActions }).notNull(),
    before: jsonb("before").$type<Record<string, unknown>>(),
    after: jsonb("after").$type<Record<string, unknown>>(),
  },
  (table) => [index("change_log_changed_at_idx").on(table.changedAt)]
);

export type ChangeLogEntry = typeof changeLog.$inferSelect;
export type ChangeAction = (typeof changeActions)[number];
