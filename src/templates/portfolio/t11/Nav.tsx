"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { ToothGlyph } from "@/templates/portfolio/t9/Marks";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Mint header: a floating white pill with the doctor's name, the section
 * links (the one you are reading on a mint ground) and a dark "Book" button.
 * It turns to glass once the page scrolls. On phones a full sheet slides in
 * from the right with large links and the clinic's phone; it sits outside the
 * header (a blurred header would trap a fixed child) and above the demo banner.
 * The name shows only after scrolling (the hero already gives it).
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
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
        <div
          className={cn(
            "mx-auto flex h-[64px] max-w-[1240px] items-center gap-3 rounded-full pl-2.5 pr-2 transition-[background-color,box-shadow] duration-300",
            scrolled ? "bg-white/80 shadow-mn ring-1 ring-mn-line backdrop-blur-xl" : "bg-white ring-1 ring-mn-line",
          )}
        >
          <a href="#top" aria-label={name} className="flex min-w-0 items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-mn-mint text-mn-ink">
              <ToothGlyph className="size-5" />
            </span>
            <span className={cn("min-w-0 leading-tight transition-opacity duration-500", scrolled ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!scrolled}>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[17px] font-extrabold tracking-[-0.02em] text-mn-ink">{name}</span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-mn-leaf">{label}</span>
            </span>
          </a>
          <nav aria-label="Sections" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-0.5">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-current={current === l.href ? "true" : undefined}
                    className={cn(
                      "block whitespace-nowrap rounded-full px-3 py-2 text-[14px] font-semibold transition xl:px-3.5",
                      current === l.href ? "bg-mn-mint-soft text-mn-ink" : "text-mn-muted hover:bg-mn-ice hover:text-mn-ink",
                    )}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-2">
            <a href="#appointment" className="hidden min-h-12 items-center gap-2 rounded-full bg-mn-ink px-5 text-sm font-bold text-white transition hover:bg-mn-ink-2 sm:inline-flex">
              <CalendarCheck aria-hidden className="size-4 text-mn-mint" /> Book a visit
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mn-menu"
              aria-label="Open menu"
              className="flex size-12 items-center justify-center rounded-full bg-mn-ink text-white lg:hidden"
            >
              <Menu aria-hidden className="size-5" />
            </button>
          </div>
        </div>
        <NavFit />
      </header>

      {/* Phone sheet, sliding in from the right */}
      <div className={cn("fixed inset-0 z-[70] lg:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className={cn("absolute inset-0 bg-mn-ink/40 backdrop-blur-sm transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        <div
          id="mn-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "absolute inset-y-0 right-0 flex w-[min(380px,100%)] flex-col overflow-y-auto bg-mn-ink px-6 pb-8 pt-5 text-white transition-transform duration-500 ease-[cubic-bezier(.65,0,.25,1)]",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-[18px] font-extrabold tracking-[-0.02em]">{name}</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex size-11 items-center justify-center rounded-full bg-white/10">
              <X className="size-5" />
            </button>
          </div>
          <ul className="mt-8 space-y-1">
            {links.map((l, i) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn("flex min-h-[54px] items-center gap-4 rounded-2xl px-3 text-[22px] font-bold tracking-[-0.02em] transition", current === l.href ? "bg-white/10 text-mn-mint" : "text-white hover:bg-white/5")}
                >
                  <span className="w-6 text-xs font-semibold tabular-nums text-white/40">{String(i + 1).padStart(2, "0")}</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto grid gap-2 pt-8">
            <a href="#appointment" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-mn-mint text-sm font-bold text-mn-ink">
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
