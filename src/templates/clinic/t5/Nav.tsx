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
 * Radiance header: sits on the ivory hero, then turns frosted ivory with a
 * fine rose line once the page scrolls (the clinic's name joins the logo
 * then; the hero already shows it). A rose underline follows the section in
 * view; full-height menu on phones.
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
    <header className={cn("sticky top-0 z-40 transition-all duration-300", solidBar ? "border-b border-rd-rose/25 bg-rd-ivory/90 shadow-[0_14px_32px_-22px_rgb(51_33_42/0.45)] backdrop-blur-md" : "border-b border-transparent bg-transparent")}>
      <div className="mx-auto flex h-[76px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={46} height={46} className="size-[46px] shrink-0 rounded-full object-cover ring-1 ring-rd-rose/40" />
          ) : (
            <span className="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-rd-cocoa font-display text-lg font-semibold text-rd-blush">{initials}</span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !solidBar && "invisible opacity-0")}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-lg font-semibold text-rd-cocoa">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[11px] font-bold uppercase tracking-[0.16em] text-rd-rose-2">{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn("relative whitespace-nowrap px-2.5 py-2 text-[15px] font-medium text-rd-text/75 transition-colors hover:text-rd-cocoa", current === l.href && "!text-rd-rose-2")}
                >
                  {l.label}
                  <span aria-hidden className={cn("absolute inset-x-3 -bottom-0.5 h-px origin-center bg-rd-rose transition-transform duration-300", current === l.href ? "scale-x-100" : "scale-x-0")} />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-4">
          <a
            href="#appointment"
            className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-rd-cocoa px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgb(51_33_42/0.9)] transition hover:-translate-y-0.5 hover:bg-rd-rose-2 sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" strokeWidth={2} />
            Book a consultation
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="rd-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-11 items-center justify-center rounded-full text-rd-cocoa ring-1 ring-rd-line transition hover:bg-rd-sand xl:hidden"
          >
            {open ? <X className="size-5" strokeWidth={2} /> : <Menu className="size-5" strokeWidth={2} />}
          </button>
        </div>
      </div>

      <div id="rd-menu" hidden={!open} className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-rd-line bg-rd-ivory px-4 pb-6 pt-2 xl:hidden">
        <ul className="divide-y divide-rd-line">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className={cn("flex min-h-12 items-center font-display text-lg font-semibold", current === l.href ? "text-rd-rose-2" : "text-rd-cocoa")}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#appointment" onClick={() => setOpen(false)} className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-rd-cocoa font-semibold text-white">
          <CalendarCheck aria-hidden className="size-5" strokeWidth={2} />
          Book a consultation
        </a>
      </div>
      <NavFit />
    </header>
  );
}
