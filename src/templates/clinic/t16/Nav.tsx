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
 * Kamal header: clear over the hero, then cream with a hairline once the
 * page scrolls, with a thin lotus-pink line along its foot that fills as you
 * read down the page. The section in view gets a small lotus dot. On phones
 * the menu slides in from the right as a blush panel.
 */
export function Nav({ name, tagline, logo, initials, links }: { name: string; tagline?: string; logo?: { url: string; alt: string }; initials: string; links: NavLink[] }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 30);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
    <header className={cn("sticky top-0 z-40 transition-colors duration-300", solid ? "bg-km-cream/95 shadow-[0_1px_0_var(--color-km-line)] backdrop-blur-md" : "bg-transparent")}>
      <div className="mx-auto flex h-[70px] max-w-[1280px] items-center gap-3 px-4 sm:h-[78px] sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={48} height={48} className="size-[46px] shrink-0 rounded-full object-cover" />
          ) : (
            <span className="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-km-plum font-display text-lg text-white">{initials}</span>
          )}
          <span className="min-w-0 leading-tight">
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-[19px] font-normal tracking-[-0.01em] text-km-plum">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[11px] font-semibold uppercase tracking-[0.12em] text-km-muted">{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn("relative block whitespace-nowrap px-3 py-2 text-[14px] font-semibold transition-colors", current === l.href ? "text-km-plum" : "text-km-muted hover:text-km-plum")}
                >
                  {l.label}
                  <span
                    aria-hidden
                    className={cn("absolute bottom-0 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-km-lotus transition-all duration-300", current === l.href ? "scale-100 opacity-100" : "scale-0 opacity-0")}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-3">
          <a
            href="#appointment"
            className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-km-plum px-5 py-3 text-sm font-bold text-white transition hover:bg-km-lotus-2 sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4 text-km-gold" />
            Book a visit
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="km-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-12 items-center justify-center rounded-full bg-km-lotus-soft text-km-plum transition hover:bg-km-lotus hover:text-white xl:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      <span aria-hidden className={cn("absolute inset-x-0 bottom-0 h-[2px] transition-opacity", solid ? "opacity-100" : "opacity-0")}>
        <span className="block h-full bg-km-lotus" style={{ width: `${(progress * 100).toFixed(1)}%` }} />
      </span>
      <NavFit />
    </header>

      {/* Outside the header: its backdrop blur would otherwise trap this fixed panel inside it. */}
      <div hidden={!open} className="fixed inset-0 z-[70] xl:hidden">
        <button type="button" aria-label="Close menu" tabIndex={-1} onClick={() => setOpen(false)} className="absolute inset-0 bg-km-plum/40 backdrop-blur-sm" />
        <div id="km-menu" role="dialog" aria-modal="true" aria-label="Menu" className="km-in absolute inset-y-0 right-0 w-full max-w-sm overflow-y-auto bg-km-blush px-7 pb-10 pt-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <span className="font-display text-[19px] text-km-plum">{name}</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-km-paper text-km-plum transition hover:bg-km-lotus hover:text-white"
            >
              <X className="size-5" />
            </button>
          </div>
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className="flex items-center gap-4 rounded-2xl px-2 py-3 transition hover:bg-km-paper/70">
                  <span aria-hidden className={cn("size-2 rounded-full", current === l.href ? "bg-km-lotus" : "bg-km-line")} />
                  <span className={cn("font-display text-[28px] font-medium leading-tight", current === l.href ? "text-km-lotus-2" : "text-km-plum")}>{l.label}</span>
                  {!l.href.startsWith("#") && <ArrowUpRight aria-hidden className="size-5 text-km-muted" />}
                </a>
              </li>
            ))}
          </ul>
          <a href="#appointment" onClick={() => setOpen(false)} className="mt-8 flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-km-plum font-bold text-white">
            <CalendarCheck aria-hidden className="size-5 text-km-gold" />
            Book a visit
          </a>
        </div>
      </div>
    </>
  );
}
