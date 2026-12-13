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

/**
 * Fresh Wellness header: a floating white pill over the hero (logo, links,
 * "Book a visit"). The clinic's name joins the logo once the page scrolls
 * (the hero already shows it). Highlights the section in view; on phones the
 * menu opens as a rounded panel under the pill.
 */
export function Nav({ name, tagline, logo, initials, links }: { name: string; tagline?: string; logo?: { url: string; alt: string }; initials: string; links: NavLink[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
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

  const showName = scrolled || open;

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div
        className={cn(
          "mx-auto flex h-16 max-w-[1220px] items-center gap-3 rounded-full bg-white/85 pl-2 pr-2 ring-1 ring-fw-line backdrop-blur-xl transition-shadow duration-300 sm:pl-3",
          scrolled ? "shadow-fw-lg" : "shadow-fw",
        )}
      >
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={48} height={48} className="size-11 shrink-0 rounded-full object-cover ring-2 ring-fw-lav-2" />
          ) : (
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-fw-indigo text-sm font-extrabold text-white">{initials}</span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !showName && "invisible opacity-0")}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[15px] font-extrabold tracking-tight text-fw-ink sm:text-base">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-xs font-semibold text-fw-mint-2">{tagline}</span>}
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
                    "rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
                    current === l.href ? "bg-fw-lav-2 text-fw-indigo" : "text-fw-text/75 hover:bg-fw-lav hover:text-fw-ink",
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
            className="hidden items-center gap-2 rounded-full bg-fw-violet px-5 py-3 text-sm font-bold text-white shadow-[0_12px_24px_-12px_rgb(91_79_224/0.9)] transition hover:-translate-y-0.5 hover:bg-fw-violet-2 sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" strokeWidth={2.2} />
            Book a visit
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="fw-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-12 items-center justify-center rounded-full bg-fw-lav text-fw-ink transition hover:bg-fw-lav-2 xl:hidden"
          >
            {open ? <X className="size-6" strokeWidth={2} /> : <Menu className="size-6" strokeWidth={2} />}
          </button>
        </div>
      </div>

      <div id="fw-menu" hidden={!open} className="mx-auto mt-2 max-h-[calc(100dvh-96px)] max-w-[1220px] overflow-y-auto rounded-3xl bg-white p-3 shadow-fw-lg ring-1 ring-fw-line xl:hidden">
        <ul className="grid gap-1 sm:grid-cols-2">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn("flex min-h-12 items-center rounded-2xl px-4 text-base font-semibold", current === l.href ? "bg-fw-lav-2 text-fw-indigo" : "text-fw-ink hover:bg-fw-lav")}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#appointment" onClick={() => setOpen(false)} className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-full bg-fw-violet font-bold text-white">
          <CalendarCheck aria-hidden className="size-5" strokeWidth={2} />
          Book a visit
        </a>
      </div>
      <NavFit />
    </header>
  );
}
