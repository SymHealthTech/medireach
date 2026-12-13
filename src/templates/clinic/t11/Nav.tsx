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

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Arnica header: a linen bar with quiet serif-free links; the section in view
 * gets a small arnica-yellow globule under it. The clinic's name joins the
 * logo once the page scrolls (the hero's label already shows it). On phones
 * the menu is a numbered list like the index of a materia medica.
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
    <header className={cn("sticky top-0 z-40 border-b transition-all duration-300", solidBar ? "border-ar-line bg-ar-linen/95 backdrop-blur-md" : "border-transparent bg-ar-linen")}>
      <div className="mx-auto flex h-[74px] max-w-[1280px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={46} height={46} className="size-[46px] shrink-0 rounded-full object-cover ring-1 ring-ar-line" />
          ) : (
            <span className="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-ar-moss font-display text-lg font-semibold text-ar-paper">{initials}</span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !solidBar && "invisible opacity-0")}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-[18px] font-semibold text-ar-ink">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[11px] font-semibold uppercase tracking-[0.16em] text-ar-moss">{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn("relative block whitespace-nowrap px-3.5 py-2 text-[15px] font-semibold transition-colors", current === l.href ? "text-ar-ink" : "text-ar-muted hover:text-ar-ink")}
                >
                  {l.label}
                  <span
                    aria-hidden
                    className={cn("absolute bottom-0 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-ar-arnica transition-all duration-300", current === l.href ? "scale-100 opacity-100" : "scale-0 opacity-0")}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-3">
          <a
            href="#appointment"
            className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-ar-moss px-5 py-3 text-sm font-bold text-white transition hover:bg-ar-ink sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" />
            Book a consultation
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="ar-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-12 items-center justify-center rounded-full border border-ar-line bg-ar-paper text-ar-ink transition hover:border-ar-moss xl:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <div id="ar-menu" hidden={!open} className="h-[calc(100dvh-74px)] overflow-y-auto bg-ar-linen px-5 pb-8 pt-2 sm:px-6 xl:hidden">
        <ul className="divide-y divide-ar-line border-y border-ar-line">
          {links.map((l, i) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 py-4">
                <span className="w-7 text-sm font-semibold tabular-nums text-ar-amber">{pad(i + 1)}</span>
                <span className={cn("font-display text-[26px] font-medium leading-tight", current === l.href ? "text-ar-moss" : "text-ar-ink")}>{l.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <a href="#appointment" onClick={() => setOpen(false)} className="mt-6 flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-ar-moss font-bold text-white">
          <CalendarCheck aria-hidden className="size-5" />
          Book a consultation
        </a>
      </div>
      <NavFit />
    </header>
  );
}
