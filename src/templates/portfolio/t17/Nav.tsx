"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CalendarCheck, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { Nib } from "./Marks";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Sepia header: a parchment running head with a double hairline under it,
 * like the top of a book's page. The doctor's name shows only after
 * scrolling (the hero already gives it). The section you are reading is
 * underlined in teal. On phones an umber panel slides in from the right with the
 * sections as a numbered contents list; it sits outside the header (a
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
      <header className={cn("sticky top-0 z-40 border-b-[3px] border-double border-se-line bg-se-vellum/90 backdrop-blur-xl transition-shadow duration-500", scrolled && "shadow-[0_14px_30px_-24px_rgb(42_29_21/0.5)]")}>
        <div className="mx-auto flex h-[74px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-se-sepia/40 text-se-sepia">
              <Nib className="size-[22px]" />
            </span>
            <span className={cn("min-w-0 leading-tight transition-opacity duration-500", scrolled ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!scrolled}>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-[19px] font-semibold tracking-[-0.01em] text-se-ink">{name}</span>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[11.5px] font-bold uppercase tracking-[0.16em] text-se-teal">{label}</span>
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
                      "relative block whitespace-nowrap px-2.5 py-2 text-[13.5px] font-semibold transition after:absolute after:inset-x-2.5 after:bottom-0.5 after:h-[2px] after:origin-left after:rounded-full after:bg-se-teal after:transition-transform xl:px-3 xl:after:inset-x-3",
                      current === l.href ? "text-se-ink after:scale-x-100" : "text-se-text/65 after:scale-x-0 hover:text-se-ink",
                    )}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <a href="#appointment" className="hidden min-h-12 items-center gap-2 rounded-full bg-se-teal px-5 text-sm font-bold text-white transition hover:bg-se-ink sm:inline-flex">
              <CalendarCheck aria-hidden className="size-4" /> Book a visit
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="se-menu"
              aria-label="Open menu"
              className="flex size-12 items-center justify-center rounded-full border border-se-line bg-se-paper text-se-ink lg:hidden"
            >
              <Menu aria-hidden className="size-5" />
            </button>
          </div>
        </div>
        <NavFit />
      </header>

      {/* Phone panel, sliding in from the right */}
      <div className={cn("fixed inset-0 z-[70] overflow-hidden lg:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className={cn("absolute inset-0 bg-se-ink/55 backdrop-blur-sm transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        <div
          id="se-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "absolute inset-y-0 right-0 flex w-[min(360px,88vw)] flex-col overflow-y-auto bg-se-umber px-6 pb-8 pt-5 text-white transition-transform duration-500 ease-[cubic-bezier(.65,0,.25,1)]",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-3">
              <Nib className="size-7 text-se-sepia-2" />
              <span className="font-display text-[19px] font-semibold">Contents</span>
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex size-11 items-center justify-center rounded-full bg-white/10">
              <X className="size-5" />
            </button>
          </div>
          <ol className="mt-6 border-t border-white/15">
            {links.map((l, i) => (
              <li key={l.href} className="border-b border-white/15">
                <a href={l.href} onClick={() => setOpen(false)} className={cn("flex min-h-[54px] items-center gap-4 text-[17px] font-semibold transition", current === l.href ? "text-se-teal-2" : "text-white hover:text-se-sepia-2")}>
                  <span className="w-6 font-display text-[14px] italic text-se-sepia-2">{i + 1}</span>
                  <span className="flex-1">{l.label}</span>
                  <ArrowRight aria-hidden className="size-4 opacity-50" />
                </a>
              </li>
            ))}
          </ol>
          <div className="mt-auto grid gap-2 pt-8">
            <a href="#appointment" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-se-teal-2 text-sm font-bold text-se-ink">
              <CalendarCheck aria-hidden className="size-4" /> Book a visit
            </a>
            {phone && (
              <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-white/10 text-sm font-semibold text-white">
                <Phone aria-hidden className="size-4" /> {formatPhone(phone)}
              </a>
            )}
            <p className="mt-2 text-center text-[13px] text-white/55">{label}</p>
          </div>
        </div>
      </div>
    </>
  );
}
