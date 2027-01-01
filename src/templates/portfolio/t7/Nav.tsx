"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CalendarCheck, Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Monogram } from "./Marks";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Blush header: a cream bar with the doctor's monogram; the section you are
 * reading gets a rose line under its link. The name shows only after
 * scrolling (the hero already gives it). On phones a wine panel slides in
 * from the right with large serif links.
 */
export function Nav({ name, tagline, links }: { name: string; tagline?: string; links: NavLink[] }) {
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
      <header className={cn("sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300", scrolled ? "border-bs-line bg-bs-cream/95 shadow-bs backdrop-blur-xl" : "border-transparent bg-bs-cream")}>
        <div className="mx-auto flex h-[74px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <Monogram name={name} className="size-11 text-[26px]" />
            <span className={cn("min-w-0 leading-tight transition-opacity duration-500", scrolled ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!scrolled}>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-[19px] font-medium tracking-tight text-bs-wine">{name}</span>
              {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-xs font-semibold italic text-bs-rose">{tagline}</span>}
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
                      "group relative block whitespace-nowrap px-2.5 py-2 text-[13px] font-semibold transition xl:px-3.5 xl:text-sm",
                      current === l.href ? "text-bs-wine" : "text-bs-muted hover:text-bs-wine",
                    )}
                  >
                    {l.label}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-2.5 bottom-0.5 h-[2px] origin-left rounded-full bg-bs-rose transition-transform duration-300 xl:inset-x-3.5",
                        current === l.href ? "scale-x-100" : "scale-x-0 group-hover:scale-x-50",
                      )}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <a
              href="#appointment"
              className="hidden items-center gap-2 rounded-full bg-bs-wine px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-bs-rose sm:inline-flex"
            >
              <CalendarCheck aria-hidden className="size-4" /> Book a visit
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="bs-menu"
              aria-label="Open menu"
              className="flex size-11 items-center justify-center rounded-full bg-bs-blush text-bs-wine lg:hidden"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
        <NavFit />
      </header>

      {/* Phone panel, sliding in from the right */}
      <div className={cn("fixed inset-0 z-50 lg:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className={cn("absolute inset-0 bg-bs-wine/40 backdrop-blur-sm transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        <div
          id="bs-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "absolute inset-y-0 right-0 flex w-[min(88vw,380px)] flex-col overflow-y-auto bg-bs-wine px-6 pb-8 pt-5 text-white shadow-bs-lg transition-transform duration-500 ease-[cubic-bezier(.65,0,.25,1)]",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between">
            <Monogram name={name} light className="size-11 text-[26px]" />
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex size-11 items-center justify-center rounded-full bg-white/10">
              <X className="size-5" />
            </button>
          </div>
          <ul className="mb-8 mt-8">
            {links.map((l, i) => (
              <li key={l.href} className="border-b border-white/10">
                <a href={l.href} onClick={() => setOpen(false)} className="group flex min-h-[60px] items-center gap-4 font-display text-[26px] font-medium">
                  <span className="w-6 text-xs font-semibold tabular-nums text-bs-gold-soft">{String(i + 1).padStart(2, "0")}</span>
                  <span className={cn("flex-1", current === l.href ? "italic text-bs-blush-2" : "")}>{l.label}</span>
                  <ArrowRight aria-hidden className="size-5 text-white/40 transition group-hover:translate-x-1 group-hover:text-white" />
                </a>
              </li>
            ))}
          </ul>
          <a href="#appointment" onClick={() => setOpen(false)} className="mt-auto flex min-h-12 items-center justify-center gap-2 rounded-full bg-bs-rose font-semibold text-white">
            <CalendarCheck aria-hidden className="size-5" /> Book a visit
          </a>
        </div>
      </div>
    </>
  );
}
