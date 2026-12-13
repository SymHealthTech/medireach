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

/** Pastel tiles for the phone menu, in turn. */
const TILES = ["bg-sb-peach-soft", "bg-sb-mint-soft", "bg-sb-sky-soft", "bg-sb-lemon-soft", "bg-sb-lilac-soft"];

/**
 * Sorbet header: a cream bar with rounded links; the section in view is a
 * lilac pill. The clinic's name joins the logo once the page scrolls (the
 * hero already shows it). On phones the menu is a grid of pastel tiles.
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
    <header className={cn("sticky top-0 z-40 transition-all duration-300", solidBar ? "bg-sb-cream/95 shadow-[0_10px_30px_-22px_rgb(43_34_81/0.5)] backdrop-blur-md" : "bg-sb-cream")}>
      <div className="mx-auto flex h-[76px] max-w-[1280px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={48} height={48} className="size-12 shrink-0 rounded-[16px] object-cover" />
          ) : (
            <span className="flex size-12 shrink-0 items-center justify-center rounded-[16px] bg-sb-lilac text-lg font-extrabold text-white">{initials}</span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !solidBar && "invisible opacity-0")}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[17px] font-extrabold tracking-tight text-sb-plum">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-xs font-semibold text-sb-violet">{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn(
                    "block whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-bold transition-colors",
                    current === l.href ? "bg-sb-lilac text-white" : "text-sb-plum/70 hover:bg-sb-lilac-soft hover:text-sb-plum",
                  )}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-2">
          <a
            href="#appointment"
            className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-sb-plum px-5 py-3 text-sm font-bold text-white shadow-[0_4px_0_rgb(43_34_81/0.25)] transition hover:-translate-y-0.5 hover:bg-sb-violet sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" strokeWidth={2.2} />
            Book a visit
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="sb-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-12 items-center justify-center rounded-[16px] bg-sb-lemon text-sb-plum shadow-[0_3px_0_rgb(43_34_81/0.15)] transition hover:-translate-y-0.5 xl:hidden"
          >
            {open ? <X className="size-5" strokeWidth={2.4} /> : <Menu className="size-5" strokeWidth={2.4} />}
          </button>
        </div>
      </div>

      <div id="sb-menu" hidden={!open} className="h-[calc(100dvh-76px)] overflow-y-auto bg-sb-cream px-4 pb-8 pt-2 sm:px-6 xl:hidden">
        <ul className="grid grid-cols-2 gap-3">
          {links.map((l, i) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn("flex min-h-[84px] items-end rounded-[22px] p-4 text-lg font-extrabold text-sb-plum", TILES[i % TILES.length], current === l.href && "ring-2 ring-sb-plum")}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#appointment" onClick={() => setOpen(false)} className="mt-5 flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-sb-plum font-bold text-white">
          <CalendarCheck aria-hidden className="size-5" strokeWidth={2.2} />
          Book a visit
        </a>
      </div>
      <NavFit />
    </header>
  );
}
