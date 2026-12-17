"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { buttonVariantClass } from "@/components/admin/admin-button";
import { AdminUserIdentity } from "@/components/admin/admin-user-identity";
import { ADMIN_PAGES } from "@/components/admin/admin-pages";
import { ADMIN_TUTORIAL_URL } from "@/components/admin/admin-tutorial";
import type { UserRole } from "@/db/schema";
import { isAdminRole } from "@/lib/format";
import { signOutAction } from "./sign-out-action";

type NavItem = {
  href: string;
  label: string;
  surface?: string;
  adminOnly?: boolean;
  ownerOnly?: boolean;
  alsoActiveFor?: string[];
  external?: boolean;
};
type NavGroup = { heading: string | null; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  {
    heading: null,
    items: [
      { href: "/admin", label: "Start here" },
      { href: "/admin/board-calendar", label: "Board calendar" },
      { href: ADMIN_TUTORIAL_URL, label: "How-to video", external: true },
    ],
  },
  {
    heading: "Pages of the website",
    items: ADMIN_PAGES.map((page) => ({
      href: page.hub,
      label: page.menuLabel,
      surface: page.surface,
      alsoActiveFor: page.alsoActiveFor,
    })),
  },
  {
    heading: "On every page",
    items: [
      { href: "/admin/announcement", label: "Top banner" },
      { href: "/admin/contact", label: "Contact info" },
    ],
  },
  {
    heading: "Website developer",
    items: [
      { href: "/admin/requests", label: "Submit a request or report an issue" },
    ],
  },
  {
    heading: "Admin only",
    items: [
      { href: "/admin/volunteers", label: "Who can sign in", adminOnly: true },
      { href: "/admin/history", label: "Change history", ownerOnly: true },
    ],
  },
];

const navLinkClass =
  "flex min-h-11 items-center gap-3 rounded-lg border-l-4 px-3 py-1.5 font-display text-base leading-snug font-medium";

const footerButton = `block rounded-lg px-3 py-2 text-sm ${buttonVariantClass("on-dark")}`;

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/admin") return pathname === "/admin";
  return [item.href, ...(item.alsoActiveFor ?? [])].some(
    (href) => pathname === href || pathname.startsWith(`${href}/`),
  );
}

export function AdminSidebar({
  user,
}: {
  user: { name: string | null; email: string | null; role: UserRole };
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const navGroupBaseId = useId();

  return (
    <header className="section-navy-scene seigaiha-rings seigaiha-rings-sky text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-72 lg:shrink-0 lg:flex-col lg:self-start">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 right-0 hidden w-1 bg-gradient-to-b from-indigo via-sky to-magenta lg:block"
      />

      <div className="relative flex items-center justify-between gap-3 px-5 py-4 lg:px-6 lg:pt-6 lg:pb-2">
        <Link href="/admin" className="flex min-w-0 items-center gap-3">
          <Image
            src="/logo-mark-white.png"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 shrink-0"
          />
          <span className="min-w-0">
            <span className="block font-display text-sm leading-snug font-semibold text-white">
              Southeast Japanese School &amp; Community Center
            </span>
            <span lang="ja" className="mt-0.5 block font-accent text-xs font-bold tracking-[0.12em] text-sky">
              サウスイースト日本語学園
            </span>
          </span>
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="admin-sidebar-panel"
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-md px-3 font-display text-base font-semibold text-white hover:bg-white/10 lg:hidden"
        >
          {open ? "Close" : "Menu"}
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            {open ? (
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      </div>

      <div
        id="admin-sidebar-panel"
        className={`relative px-5 pb-5 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:px-6 ${
          open ? "block" : "hidden lg:flex"
        }`}
      >
        <nav aria-label="Admin sections" className="flex flex-col pt-2">
          {NAV_GROUPS.map((group, index) => {
            const items = group.items.filter(
              (item) =>
                (!item.adminOnly || isAdminRole(user.role)) &&
                (!item.ownerOnly || user.role === "owner")
            );
            if (items.length === 0) return null;
            const headingId = `${navGroupBaseId}-${index}`;
            return (
              <div key={group.heading ?? "root"}>
                {group.heading && (
                  <p
                    id={headingId}
                    className="mt-6 mb-2 px-3 font-display text-xs font-semibold tracking-[0.18em] text-sky uppercase"
                  >
                    {group.heading}
                  </p>
                )}
                <ul aria-labelledby={group.heading ? headingId : undefined} className="flex flex-col gap-0.5">
                  {items.map((item) => {
                    if (item.external) {
                      return (
                        <li key={item.href}>
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setOpen(false)}
                            className={`${navLinkClass} border-transparent text-white/85 hover:bg-white/5 hover:text-white`}
                          >
                            {item.label}
                            <span className="sr-only"> (opens YouTube in a new tab)</span>
                            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                              <path
                                d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </a>
                        </li>
                      );
                    }
                    const active = isActive(pathname, item);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`${navLinkClass} ${
                            active
                              ? "border-sky bg-white/10 text-white"
                              : "border-transparent text-white/85 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          {item.surface && (
                            <span
                              aria-hidden="true"
                              className={`h-3.5 w-3.5 shrink-0 rounded-full ring-2 ring-white/30 ${item.surface}`}
                            />
                          )}
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="mt-5 border-t border-white/15 pt-4 lg:mt-auto">
          <Link
            href="/admin/profile"
            onClick={() => setOpen(false)}
            className="block rounded-md p-1.5 hover:bg-white/10"
          >
            <AdminUserIdentity user={user} caption="Your profile" />
          </Link>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Link href="/" className={`${footerButton} text-center`}>
              View website
            </Link>
            <form action={signOutAction}>
              <button type="submit" className={`${footerButton} w-full`}>
                Sign out
              </button>
            </form>
          </div>
        </div>
      </div>
    </header>
  );
}
