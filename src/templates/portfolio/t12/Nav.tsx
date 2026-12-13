"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { LeafGlyph } from "./Marks";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Neem header: clear over the hero photos (white words), then warm ivory
 * glass with forest words once the page scrolls; the name shows only after
 * scrolling (the hero already gives it). The section you are reading
 * is underlined in gold. On phones a forest-green sheet slides down with
 * large serif links and the clinic's phone; it sits outside the header (a
 * blurred header would trap a fixed child) and above the demo banner.
 */
export function Nav({ name, label, links, phone }: { name: string; label: string; links: NavLink[]; phone?: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const y = window.scrollY + 180;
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
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 transition-[background-color,box-shadow,color] duration-500",
          scrolled ? "bg-nm-ivory/85 text-nm-forest shadow-[0_1px_0_rgb(15_42_29/0.08)] backdrop-blur-xl" : "bg-transparent text-white",
        )}
      >
        <div className="mx-auto flex h-[78px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full ring-1 transition", scrolled ? "bg-nm-forest text-nm-gold-2 ring-nm-forest" : "bg-white/10 text-nm-gold-2 ring-nm-gold/60 backdrop-blur")}>
              <LeafGlyph className="size-[22px]" />
            </span>
            <span className={cn("min-w-0 leading-tight transition-opacity duration-500", scrolled ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!scrolled}>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-[19px] font-semibold tracking-[-0.01em]">{name}</span>
              <span className={cn("block text-[11px] font-semibold uppercase tracking-[0.2em]", scrolled ? "text-nm-gold-ink" : "text-nm-gold-2")}>{label}</span>
            </span>
          </a>
          <nav aria-label="Sections" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-1">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-current={current === l.href ? "true" : undefined}
                    className={cn(
                      "relative block whitespace-nowrap px-3 py-2 text-[14px] font-medium transition after:absolute after:inset-x-3 after:bottom-0.5 after:h-px after:origin-left after:bg-nm-gold after:transition-transform after:duration-300 xl:px-3.5",
                      current === l.href ? "after:scale-x-100" : "opacity-80 after:scale-x-0 hover:opacity-100 hover:after:scale-x-100",
                    )}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <a
              href="#appointment"
              className="hidden min-h-12 items-center gap-2 rounded-full bg-nm-gold px-5 text-sm font-bold text-nm-forest transition hover:bg-nm-gold-2 sm:inline-flex"
            >
              <CalendarCheck aria-hidden className="size-4" /> Book a consultation
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="nm-menu"
              aria-label="Open menu"
              className={cn("flex size-12 items-center justify-center rounded-full ring-1 lg:hidden", scrolled ? "bg-nm-forest text-white ring-nm-forest" : "bg-white/10 text-white ring-white/30 backdrop-blur")}
            >
              <Menu aria-hidden className="size-5" />
            </button>
          </div>
        </div>
        <NavFit />
      </header>

      {/* Phone sheet, sliding down from the top */}
      <div className={cn("fixed inset-0 z-[70] lg:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className={cn("absolute inset-0 bg-nm-forest/50 backdrop-blur-sm transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        <div
          id="nm-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "absolute inset-x-0 top-0 flex max-h-full flex-col overflow-y-auto rounded-b-[32px] bg-nm-forest px-6 pb-8 pt-5 text-white transition-transform duration-500 ease-[cubic-bezier(.65,0,.25,1)]",
            open ? "translate-y-0" : "-translate-y-full",
          )}
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2.5 font-display text-[19px] font-semibold">
              <LeafGlyph className="size-5 text-nm-gold-2" /> {name}
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex size-11 items-center justify-center rounded-full bg-white/10">
              <X className="size-5" />
            </button>
          </div>
          <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn("flex min-h-[56px] items-center justify-between font-display text-[24px] font-medium transition", current === l.href ? "text-nm-gold-2" : "text-white")}
                >
                  {l.label}
                  <span aria-hidden className="text-sm text-white/40">→</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-7 grid gap-2">
            <a href="#appointment" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-nm-gold text-sm font-bold text-nm-forest">
              <CalendarCheck aria-hidden className="size-4" /> Book a consultation
            </a>
            {phone && (
              <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-white/10 text-sm font-semibold text-white">
                <Phone aria-hidden className="size-4" /> {formatPhone(phone)}
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
