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
 * Pulsatilla header: a light bar with the clinic's flower-violet name;
 * the section in view gets a soft lilac pill. It lifts onto a blurred white
 * once the page scrolls. On phones the menu fills the screen with large
 * links over a ripple of rings.
 */
export function Nav({ name, tagline, logo, initials, links }: { name: string; tagline?: string; logo?: { url: string; alt: string }; initials: string; links: NavLink[] }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 24);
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

  const lifted = solid || open;

  return (
    <header className={cn("sticky top-0 z-40 transition-all duration-300", lifted ? "bg-pu-white/90 shadow-[0_1px_0_var(--color-pu-line)] backdrop-blur-md" : "bg-pu-mist")}>
      <div className="mx-auto flex h-[76px] max-w-[1280px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={46} height={46} className="size-[46px] shrink-0 rounded-full object-cover" />
          ) : (
            <span className="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-pu-violet text-lg font-bold text-white">{initials}</span>
          )}
          <span className="min-w-0 leading-tight xl:max-2xl:hidden">
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[17px] font-bold tracking-[-0.01em] text-pu-ink">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[12px] font-semibold text-pu-muted">{tagline}</span>}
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
                    "block whitespace-nowrap rounded-full px-3.5 py-2 text-[14.5px] font-semibold transition-colors",
                    current === l.href ? "bg-pu-lilac-soft text-pu-violet" : "text-pu-muted hover:text-pu-ink",
                  )}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-3">
          <a
            href="#appointment"
            className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-pu-violet px-5 py-3 text-sm font-bold text-white shadow-pu transition hover:bg-pu-ink sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" />
            Book a consultation
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="pu-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-12 items-center justify-center rounded-full bg-pu-white text-pu-ink ring-1 ring-pu-line transition hover:ring-pu-violet xl:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <div id="pu-menu" hidden={!open} className="relative h-[calc(100dvh-76px)] overflow-y-auto overflow-x-hidden bg-pu-mist px-5 pb-8 pt-4 sm:px-6 xl:hidden">
        <span aria-hidden className="pointer-events-none absolute -bottom-40 -right-40 size-[420px] rounded-full border border-pu-lilac" />
        <span aria-hidden className="pointer-events-none absolute -bottom-24 -right-24 size-[260px] rounded-full border border-pu-lilac/70" />
        <ul className="relative space-y-1">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-2xl px-4 py-3.5 text-[24px] font-bold tracking-[-0.02em] transition",
                  current === l.href ? "bg-pu-white text-pu-violet shadow-pu" : "text-pu-ink hover:bg-pu-white",
                )}
              >
                {l.label}
                <ArrowUpRight aria-hidden className="size-5 text-pu-lilac" />
              </a>
            </li>
          ))}
        </ul>
        <a href="#appointment" onClick={() => setOpen(false)} className="relative mt-6 flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-pu-violet font-bold text-white">
          <CalendarCheck aria-hidden className="size-5" />
          Book a consultation
        </a>
      </div>
      <NavFit />
    </header>
  );
}
