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
 * Emerald Care header: white text over the dark hero photos, then warm cream
 * with a thin gold line once the page scrolls (the clinic's name joins the
 * logo then; the hero already shows it). Serif links with a gold underline on
 * the section in view; full-height menu on phones.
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

  const light = solid || open;

  return (
    <header className={cn("sticky top-0 z-40 transition-all duration-300", light ? "border-b border-ec-gold/40 bg-ec-cream/95 shadow-[0_12px_30px_-18px_rgb(15_61_51/0.35)] backdrop-blur-md" : "border-b border-white/10 bg-transparent")}>
      <div className="mx-auto flex h-[78px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={48} height={48} className={cn("size-12 shrink-0 rounded-full object-cover transition", light ? "ring-1 ring-ec-gold/50" : "ring-2 ring-ec-gold/70")} />
          ) : (
            <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold", light ? "bg-ec-forest text-ec-gold" : "bg-white/10 text-ec-gold ring-1 ring-ec-gold/60")}>{initials}</span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !light && "invisible opacity-0")}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-lg font-semibold text-ec-forest">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-xs font-semibold uppercase tracking-[0.14em] text-ec-gold-2">{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn("relative px-3 py-2 text-[15px] font-semibold transition-colors", light ? "text-ec-text/80 hover:text-ec-forest" : "text-white/85 hover:text-white", current === l.href && (light ? "!text-ec-emerald" : "!text-white"))}
                >
                  {l.label}
                  <span aria-hidden className={cn("absolute inset-x-3 -bottom-0.5 h-px origin-center bg-ec-gold transition-transform duration-300", current === l.href ? "scale-x-100" : "scale-x-0")} />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-4">
          <a
            href="#appointment"
            className="hidden items-center gap-2 rounded-md bg-ec-gold px-5 py-3 text-sm font-bold uppercase tracking-[0.08em] text-ec-forest shadow-[0_12px_24px_-14px_rgb(201_162_77/0.9)] transition hover:-translate-y-0.5 hover:bg-ec-gold-2 hover:text-white sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" strokeWidth={2.2} />
            Book appointment
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="ec-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className={cn("flex size-11 items-center justify-center rounded-md transition xl:hidden", light ? "text-ec-forest hover:bg-ec-sand" : "text-white hover:bg-white/10")}
          >
            {open ? <X className="size-6" strokeWidth={2} /> : <Menu className="size-6" strokeWidth={2} />}
          </button>
        </div>
      </div>

      <div id="ec-menu" hidden={!open} className="max-h-[calc(100dvh-78px)] overflow-y-auto border-t border-ec-line bg-ec-cream px-4 pb-6 pt-2 xl:hidden">
        <ul className="divide-y divide-ec-line">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className={cn("flex min-h-12 items-center font-display text-lg font-semibold", current === l.href ? "text-ec-emerald" : "text-ec-forest")}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#appointment" onClick={() => setOpen(false)} className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-md bg-ec-gold font-bold uppercase tracking-[0.08em] text-ec-forest">
          <CalendarCheck aria-hidden className="size-5" strokeWidth={2} />
          Book appointment
        </a>
      </div>
      <NavFit />
    </header>
  );
}
