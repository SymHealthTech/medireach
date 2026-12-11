"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarCheck,
  CalendarDays,
  ExternalLink,
  IdCard,
  IndianRupee,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  Moon,
  Newspaper,
  Settings,
  Sun,
  UserRound,
  UserRoundCog,
  Users,
  X,
} from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { InstallAppButton } from "@/components/dashboard/InstallAppButton";
import { DASH_THEME_COOKIE } from "@/components/dashboard/prefs";
import { cn } from "@/lib/cn";

/** Icons by name: server layouts pass names, never components (props must be serialisable). */
const ICONS = {
  overview: LayoutDashboard,
  queue: CalendarDays,
  patients: Users,
  money: IndianRupee,
  requests: CalendarCheck,
  website: UserRound,
  site: Building2,
  tips: Newspaper,
  card: IdCard,
  staff: UserRoundCog,
  settings: Settings,
  sites: LayoutGrid,
} as const;
export type DashIcon = keyof typeof ICONS;

export interface DashNavItem {
  href: string;
  label: string;
  /** Shorter label for the phone tab bar. */
  short?: string;
  icon: DashIcon;
  badge?: number;
  /** Exact match only (overview pages). */
  exact?: boolean;
  /** Shown in the phone tab bar. */
  tab?: boolean;
}

export interface DashNavGroup {
  label: string;
  items: DashNavItem[];
}

/**
 * The login dashboard's frame, shared by doctors, clinic/hospital owners and
 * receptionists: a sidebar with the practice's name, grouped navigation,
 * Install app, light/dark switch and log out; on phones a top bar with a
 * menu drawer and a tab bar at the bottom (it feels like an app once installed).
 *
 * Dark mode is a cookie (path "/"), applied to this wrapper and, while
 * mounted, to <html> so dialogs (portals) match.
 */
export function DashboardShell({
  brand,
  nav,
  initialDark,
  websiteUrl,
  logout,
  roleLabel,
  children,
}: {
  brand: { name: string; subtitle: string; logoUrl?: string };
  nav: DashNavGroup[];
  initialDark: boolean;
  websiteUrl?: string;
  /** The log-out control (client component from the layout). */
  logout: React.ReactNode;
  /** "Receptionist" etc., shown under the name. */
  roleLabel?: string;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const [dark, setDark] = useState(initialDark);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    return () => document.documentElement.classList.remove("dark");
  }, [dark]);

  // Close the drawer after navigating.
  useEffect(() => setOpen(false), [path]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.cookie = `${DASH_THEME_COOKIE}=${next ? "dark" : "light"}; path=/; max-age=31536000; samesite=lax`;
  }

  const isActive = (it: DashNavItem) => (it.exact ? path === it.href : path === it.href || path.startsWith(`${it.href}/`));
  const all = nav.flatMap((g) => g.items);
  // The most specific match wins (/account vs /account/patients).
  const active = all.filter(isActive).sort((a, b) => b.href.length - a.href.length)[0];
  const tabs = all.filter((it) => it.tab).slice(0, 4);

  const initials = brand.name
    .replace(/^(dr\.?\s+)/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  const brandBlock = (
    <div className="flex min-w-0 items-center gap-3">
      {brand.logoUrl ? (
        <Image src={brand.logoUrl} alt="" width={44} height={44} className="size-11 shrink-0 rounded-xl object-cover ring-1 ring-line" />
      ) : (
        <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-lagoon to-ink-700 font-display text-lg font-semibold text-white dark:from-lagoon dark:to-sage">
          {initials || "M"}
        </span>
      )}
      <span className="min-w-0 leading-tight">
        <span className="block truncate font-semibold text-ink">{brand.name}</span>
        <span className="block truncate text-xs text-muted-foreground">{roleLabel ?? brand.subtitle}</span>
      </span>
    </div>
  );

  const navList = (
    <nav aria-label="Dashboard" className="space-y-6">
      {nav.map((g) => (
        <div key={g.label}>
          <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground/80">{g.label}</p>
          <ul className="space-y-0.5">
            {g.items.map((it) => {
              const Icon = ICONS[it.icon];
              const on = active?.href === it.href;
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "group relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-[14.5px] font-semibold transition",
                      on ? "bg-lagoon/10 text-lagoon dark:bg-lagoon/15" : "text-body/75 hover:bg-muted hover:text-ink",
                    )}
                  >
                    {on && <span aria-hidden className="absolute -left-3 top-2 bottom-2 w-1 rounded-r-full bg-lagoon" />}
                    <Icon aria-hidden className={cn("size-[18px] shrink-0", on ? "text-lagoon" : "text-muted-foreground group-hover:text-lagoon")} strokeWidth={2} />
                    <span className="flex-1 truncate">{it.label}</span>
                    {it.badge ? <span className="rounded-full bg-marigold px-2 py-0.5 text-xs font-bold text-white">{it.badge}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const themeButton = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className="inline-flex size-10 items-center justify-center rounded-[10px] border border-line bg-surface text-ink transition hover:border-ink/30"
    >
      {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );

  return (
    <div className={cn("min-h-dvh bg-paper text-body", dark && "dark")}>
      <Toaster position="top-center" theme={dark ? "dark" : "light"} />

      {/* Sidebar (large screens) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[272px] flex-col border-r border-line bg-surface lg:flex">
        <div className="border-b border-line px-5 py-5">{brandBlock}</div>
        <div className="flex-1 overflow-y-auto px-5 py-6">{navList}</div>
        <div className="space-y-3 border-t border-line px-5 py-4">
          <InstallAppButton />
          {websiteUrl && (
            <a href={websiteUrl} target="_blank" rel="noopener" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-lagoon hover:bg-muted">
              <ExternalLink aria-hidden className="size-4" /> View website
            </a>
          )}
          <div className="flex items-center justify-between gap-2">
            {themeButton}
            {logout}
          </div>
          <p className="px-1 text-[11px] text-muted-foreground">Dashboard by MediReach</p>
        </div>
      </aside>

      {/* Top bar (phones and tablets) */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="-ml-1 inline-flex size-10 items-center justify-center rounded-[10px] text-ink hover:bg-muted">
          <Menu className="size-5" />
        </button>
        <div className="min-w-0 flex-1">{brandBlock}</div>
        {themeButton}
      </header>

      {/* Drawer (phones and tablets) */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-[320px] flex-col bg-surface shadow-lift">
            <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-4">
              {brandBlock}
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="inline-flex size-10 items-center justify-center rounded-[10px] text-ink hover:bg-muted">
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{navList}</div>
            <div className="space-y-3 border-t border-line px-5 py-4">
              <InstallAppButton />
              {websiteUrl && (
                <a href={websiteUrl} target="_blank" rel="noopener" className="flex items-center gap-2 px-1 text-sm font-semibold text-lagoon">
                  <ExternalLink aria-hidden className="size-4" /> View website
                </a>
              )}
              {logout}
            </div>
          </div>
        </div>
      )}

      <div className="lg:pl-[272px]">
        <div className="mx-auto max-w-[1240px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-14 lg:pt-8">{children}</div>
      </div>

      {/* Tab bar (phones and tablets) */}
      {tabs.length > 0 && (
        <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
          <ul className="mx-auto flex max-w-lg">
            {tabs.map((it) => {
              const Icon = ICONS[it.icon];
              const on = active?.href === it.href;
              return (
                <li key={it.href} className="flex-1">
                  <Link href={it.href} aria-current={on ? "page" : undefined} className={cn("relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold", on ? "text-lagoon" : "text-muted-foreground")}>
                    <Icon aria-hidden className="size-5" strokeWidth={on ? 2.25 : 1.9} />
                    {it.short ?? it.label}
                    {it.badge ? <span className="absolute right-[calc(50%-22px)] top-2 rounded-full bg-marigold px-1.5 text-[10px] font-bold text-white">{it.badge}</span> : null}
                  </Link>
                </li>
              );
            })}
            <li className="flex-1">
              <button type="button" onClick={() => setOpen(true)} className="flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted-foreground">
                <Menu aria-hidden className="size-5" /> More
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
