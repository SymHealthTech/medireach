"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { CalendarCheck, Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/** Devanagari numerals for the phone menu (decorative; the English label is what is read). */
const DEV = ["१", "२", "३", "४", "५", "६", "७", "८", "९", "१०", "११", "१२"];

/**
 * Tulsi header: a sandalwood bar edged with a fine row of kolam dots; the
 * section in view gets a small turmeric diamond under it. The clinic's name
 * joins the logo once the page scrolls. On phones the menu is numbered in
 * Devanagari numerals, like the folios of a manuscript.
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

  const solidBar = solid || open;

  return (
    <header className={cn("sticky top-0 z-40 transition-all duration-300", solidBar ? "bg-tl-cream/95 shadow-tl backdrop-blur-md" : "bg-tl-cream")}>
      <div className="mx-auto flex h-[74px] max-w-[1280px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={46} height={46} className="size-[46px] shrink-0 rounded-full object-cover ring-2 ring-tl-turmeric/60" />
          ) : (
            <span className="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-tl-leaf font-display text-lg font-semibold text-tl-paper">{initials}</span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !solidBar && "invisible opacity-0")}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-[18px] font-semibold text-tl-ink">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[11px] font-semibold uppercase tracking-[0.16em] text-tl-leaf">{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn("relative block whitespace-nowrap px-3.5 py-2 text-[15px] font-semibold transition-colors", current === l.href ? "text-tl-ink" : "text-tl-muted hover:text-tl-ink")}
                >
                  {l.label}
                  <span
                    aria-hidden
                    className={cn("absolute bottom-0 left-1/2 size-1.5 -translate-x-1/2 rotate-45 bg-tl-turmeric transition-all duration-300", current === l.href ? "scale-100 opacity-100" : "scale-0 opacity-0")}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-3">
          <a
            href="#appointment"
            className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-tl-leaf px-5 py-3 text-sm font-bold text-white transition hover:bg-tl-ink sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" />
            Book a consultation
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="tl-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-12 items-center justify-center rounded-full border border-tl-line bg-tl-paper text-tl-ink transition hover:border-tl-leaf xl:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      <div aria-hidden className={cn("tl-dots h-[6px] transition-opacity duration-300", solidBar ? "opacity-100" : "opacity-0")} />

      <div id="tl-menu" hidden={!open} className="h-[calc(100dvh-80px)] overflow-y-auto bg-tl-cream px-5 pb-8 pt-2 sm:px-6 xl:hidden">
        <ul className="divide-y divide-tl-line border-y border-tl-line">
          {links.map((l, i) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 py-4">
                <span aria-hidden className="w-8 text-lg font-semibold text-tl-brass">
                  {DEV[i] ?? i + 1}
                </span>
                <span className={cn("font-display text-[26px] font-medium leading-tight", current === l.href ? "text-tl-kumkum" : "text-tl-ink")}>{l.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <a href="#appointment" onClick={() => setOpen(false)} className="mt-6 flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-tl-leaf font-bold text-white">
          <CalendarCheck aria-hidden className="size-5" />
          Book a consultation
        </a>
      </div>
      <NavFit />
    </header>
  );
}
