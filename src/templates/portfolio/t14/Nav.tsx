"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { Lamp } from "./Marks";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Tamra header: a thin kasavu-gold line along the top, clear over the hero
 * photos (white words), then cream glass with maroon words once the page
 * scrolls. The name shows only after scrolling (the hero already gives it).
 * The section you are reading is marked by a copper line. On phones a maroon
 * sheet drops down with numbered links; it sits outside the header (a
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
      <header className={cn("sticky top-0 z-40 transition-[background-color,box-shadow] duration-500", scrolled ? "bg-tm-paper/90 shadow-[0_1px_0_rgb(42_16_18/0.08),0_14px_30px_-24px_rgb(42_16_18/0.5)] backdrop-blur-xl" : "bg-transparent")}>
        <div aria-hidden className="h-[3px] bg-gradient-to-r from-tm-copper via-tm-gold to-tm-copper" />
        <div className="mx-auto flex h-[75px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full ring-1 transition", scrolled ? "bg-tm-maroon text-tm-gold-2 ring-tm-maroon" : "bg-white/10 text-tm-gold-2 ring-white/25 backdrop-blur")}>
              <Lamp className="size-[22px]" />
            </span>
            <span className={cn("min-w-0 leading-tight transition-opacity duration-500", scrolled ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!scrolled}>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-[19px] font-semibold tracking-[-0.01em] text-tm-deep">{name}</span>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[12px] font-semibold text-tm-copper-ink">{label}</span>
            </span>
          </a>
          <nav aria-label="Sections" className="ml-auto hidden lg:block">
            <ul className="flex items-center">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-current={current === l.href ? "true" : undefined}
                    className={cn(
                      "relative block whitespace-nowrap px-3 py-2 text-[14px] font-semibold transition xl:px-3.5",
                      scrolled ? (current === l.href ? "text-tm-maroon" : "text-tm-text/70 hover:text-tm-maroon") : current === l.href ? "text-white" : "text-white/75 hover:text-white",
                    )}
                  >
                    {l.label}
                    <span aria-hidden className={cn("absolute inset-x-3 -bottom-0.5 h-[2px] origin-left bg-tm-copper transition-transform duration-300 xl:inset-x-3.5", current === l.href ? "scale-x-100" : "scale-x-0")} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <a
              href="#appointment"
              className={cn("hidden min-h-12 items-center gap-2 rounded-full px-5 text-sm font-bold transition sm:inline-flex", scrolled ? "bg-tm-maroon text-white hover:bg-tm-deep" : "bg-tm-gold text-tm-deep hover:bg-tm-gold-2")}
            >
              <CalendarCheck aria-hidden className="size-4" /> Book a visit
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="tm-menu"
              aria-label="Open menu"
              className={cn("flex size-12 items-center justify-center rounded-full lg:hidden", scrolled ? "bg-tm-maroon text-white" : "bg-white/10 text-white ring-1 ring-white/25 backdrop-blur")}
            >
              <Menu aria-hidden className="size-5" />
            </button>
          </div>
        </div>
        <NavFit />
      </header>

      {/* Phone sheet, dropping down from the top */}
      <div className={cn("fixed inset-0 z-[70] lg:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className={cn("absolute inset-0 bg-tm-deep/60 backdrop-blur-sm transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        <div
          id="tm-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "absolute inset-x-0 top-0 flex max-h-[100svh] flex-col overflow-y-auto rounded-b-[32px] bg-tm-maroon px-6 pb-8 pt-5 text-white transition-transform duration-500 ease-[cubic-bezier(.65,0,.25,1)]",
            open ? "translate-y-0" : "-translate-y-full",
          )}
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-3">
              <Lamp className="size-7 text-tm-gold-2" />
              <span className="font-display text-[19px] font-semibold">{name}</span>
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex size-11 items-center justify-center rounded-full bg-white/10">
              <X className="size-5" />
            </button>
          </div>
          <div aria-hidden className="tm-kasavu mt-5 opacity-70" />
          <ul className="mt-4 space-y-1">
            {links.map((l, i) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn("flex min-h-[52px] items-center gap-4 rounded-2xl px-3 font-display text-[21px] font-semibold transition", current === l.href ? "bg-white/10 text-tm-gold-2" : "text-white hover:bg-white/5")}
                >
                  <span aria-hidden className="w-6 font-sans text-[12px] font-bold tabular-nums text-white/45">{String(i + 1).padStart(2, "0")}</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-2">
            <a href="#appointment" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-tm-gold text-sm font-bold text-tm-deep">
              <CalendarCheck aria-hidden className="size-4" /> Book a visit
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
