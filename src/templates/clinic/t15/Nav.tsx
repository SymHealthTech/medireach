"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarCheck, Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Kesar header: a white capsule that floats over the page once it scrolls
 * (flat on the ivory at the top). The section in view sits in a soft
 * saffron pill. On phones the menu opens as a full indigo screen with large
 * links, numbered in saffron.
 */
export function Nav({ name, tagline, logo, initials, links }: { name: string; tagline?: string; logo?: { url: string; alt: string }; initials: string; links: NavLink[] }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 40);
      const y = window.scrollY + 160;
      let active = "";
      for (const l of links) {
        if (!l.href.startsWith("#")) continue;
        const el = document.querySelector<HTMLElement>(l.href);
        if (el && el.offsetTop <= y) active = l.href;
      }
      setCurrent(active);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [links]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-4 sm:pt-3">
      <div
        className={cn(
          "mx-auto flex h-[64px] max-w-[1280px] items-center gap-3 rounded-full pl-2 pr-2 transition-all duration-300 sm:h-[68px] sm:pl-3",
          solid || open ? "bg-ks-paper/95 shadow-ks ring-1 ring-ks-line backdrop-blur-md" : "bg-transparent",
        )}
      >
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={46} height={46} className="size-[44px] shrink-0 rounded-full object-cover" />
          ) : (
            <span className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-ks-ink text-base font-extrabold text-white">{initials}</span>
          )}
          <span className="min-w-0 leading-tight">
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[16px] font-extrabold tracking-[-0.01em] text-ks-ink">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[11px] font-semibold text-ks-muted">{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn(
                    "block whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-semibold transition-colors",
                    current === l.href ? "bg-ks-saffron-soft text-ks-ink" : "text-ks-muted hover:bg-ks-sand hover:text-ks-ink",
                  )}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-2">
          <a
            href="#appointment"
            className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-ks-saffron px-5 py-3 text-sm font-extrabold text-ks-ink transition hover:bg-ks-ink hover:text-white sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" />
            Book a visit
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="ks-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-12 items-center justify-center rounded-full bg-ks-ink text-white transition hover:bg-ks-ink-2 xl:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <div id="ks-menu" hidden={!open} className="fixed inset-x-0 bottom-0 top-[76px] overflow-y-auto bg-ks-ink px-6 pb-10 pt-6 text-white sm:top-[84px] xl:hidden">
        <ul className="space-y-1">
          {links.map((l, i) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 rounded-2xl px-2 py-3 transition hover:bg-white/5">
                <span aria-hidden className="w-7 text-sm font-extrabold tabular-nums text-ks-saffron">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={cn("text-[28px] font-extrabold leading-tight tracking-[-0.02em]", current === l.href ? "text-ks-saffron" : "text-white")}>{l.label}</span>
                {!l.href.startsWith("#") && <ArrowUpRight aria-hidden className="size-5 self-center text-white/50" />}
              </a>
            </li>
          ))}
        </ul>
        <a href="#appointment" onClick={() => setOpen(false)} className="mt-8 flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-ks-saffron font-extrabold text-ks-ink">
          <CalendarCheck aria-hidden className="size-5" />
          Book a visit
        </a>
      </div>
      <NavFit />
    </header>
  );
}
