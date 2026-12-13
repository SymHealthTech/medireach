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
 * Aura header: the links sit in a white pill in the middle of the cream bar;
 * once the page scrolls the bar turns frosted cream and the clinic's name
 * joins the logo (the hero already shows it). The section in view is a
 * filled terracotta pill; a full-height menu on phones.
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
    <header
      className={cn("sticky top-0 z-40 transition-all duration-300", solidBar ? "bg-au-cream/90 shadow-[0_12px_30px_-22px_rgb(47_53_39/0.5)] backdrop-blur-md" : "bg-au-cream")}
    >
      <div className="mx-auto flex h-[76px] max-w-[1280px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={46} height={46} className="size-[46px] shrink-0 rounded-full object-cover ring-2 ring-white" />
          ) : (
            <span className="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-au-clay text-lg font-extrabold text-white">{initials}</span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !solidBar && "invisible opacity-0")}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[17px] font-extrabold tracking-tight text-au-olive">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-xs font-semibold text-au-clay">{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="mx-auto hidden xl:block">
          <ul className="flex items-center gap-1 rounded-full bg-white p-1.5 shadow-au ring-1 ring-au-line">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn(
                    "block whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-semibold transition-colors",
                    current === l.href ? "bg-au-clay text-white" : "text-au-olive/75 hover:bg-au-sand hover:text-au-olive",
                  )}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <a
            href="#appointment"
            className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-au-olive px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-au-clay sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" strokeWidth={2} />
            Book a visit
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="au-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-11 items-center justify-center rounded-full bg-white text-au-olive shadow-au ring-1 ring-au-line transition hover:bg-au-sand xl:hidden"
          >
            {open ? <X className="size-5" strokeWidth={2} /> : <Menu className="size-5" strokeWidth={2} />}
          </button>
        </div>
      </div>

      <div id="au-menu" hidden={!open} className="h-[calc(100dvh-76px)] overflow-y-auto bg-au-cream px-4 pb-8 pt-2 sm:px-6 xl:hidden">
        <ul className="space-y-2">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex min-h-14 items-center rounded-2xl px-5 text-lg font-bold",
                  current === l.href ? "bg-au-clay text-white" : "bg-white text-au-olive ring-1 ring-au-line",
                )}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#appointment" onClick={() => setOpen(false)} className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-full bg-au-olive font-bold text-white">
          <CalendarCheck aria-hidden className="size-5" strokeWidth={2} />
          Book a visit
        </a>
      </div>
      <NavFit />
    </header>
  );
}
