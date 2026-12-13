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
 * Pearl header: a light bar with plain links; the section in view gets an
 * aqua dot under it. Once the page scrolls the bar turns white with a soft
 * shadow and the clinic's name joins the logo (the hero already shows it).
 * A full-height menu on phones.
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
    <header className={cn("sticky top-0 z-40 transition-all duration-300", solidBar ? "bg-white/95 shadow-[0_12px_30px_-22px_rgb(11_43_64/0.45)] backdrop-blur-md" : "bg-pl-pearl")}>
      <div className="mx-auto flex h-[74px] max-w-[1280px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={46} height={46} className="size-[46px] shrink-0 rounded-2xl object-cover" />
          ) : (
            <span className="flex size-[46px] shrink-0 items-center justify-center rounded-2xl bg-pl-ink text-lg font-extrabold text-white">{initials}</span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !solidBar && "invisible opacity-0")}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[17px] font-extrabold tracking-tight text-pl-ink">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-xs font-semibold text-pl-aqua-2">{tagline}</span>}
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
                    "relative block whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] font-semibold transition-colors",
                    current === l.href ? "text-pl-ink" : "text-pl-ink/65 hover:text-pl-ink",
                  )}
                >
                  {l.label}
                  <span
                    aria-hidden
                    className={cn("absolute bottom-0 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-pl-aqua transition-transform duration-300", current === l.href ? "scale-100" : "scale-0")}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-2">
          <a
            href="#appointment"
            className="hidden items-center gap-2 whitespace-nowrap rounded-2xl bg-pl-ink px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-pl-aqua-2 sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" strokeWidth={2} />
            Book a visit
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="pl-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-11 items-center justify-center rounded-2xl bg-white text-pl-ink shadow-pl ring-1 ring-pl-line transition hover:bg-pl-foam xl:hidden"
          >
            {open ? <X className="size-5" strokeWidth={2} /> : <Menu className="size-5" strokeWidth={2} />}
          </button>
        </div>
      </div>

      <div id="pl-menu" hidden={!open} className="h-[calc(100dvh-74px)] overflow-y-auto bg-white px-4 pb-8 pt-2 sm:px-6 xl:hidden">
        <ul className="divide-y divide-pl-line">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn("flex min-h-14 items-center justify-between text-lg font-bold", current === l.href ? "text-pl-aqua-2" : "text-pl-ink")}
              >
                {l.label}
                {current === l.href && <span aria-hidden className="size-2 rounded-full bg-pl-aqua" />}
              </a>
            </li>
          ))}
        </ul>
        <a href="#appointment" onClick={() => setOpen(false)} className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-pl-ink font-bold text-white">
          <CalendarCheck aria-hidden className="size-5" strokeWidth={2} />
          Book a visit
        </a>
      </div>
      <NavFit />
    </header>
  );
}
