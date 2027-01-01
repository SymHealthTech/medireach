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
 * Coral header: a shell-white bar with the doctor's name in Fraunces beside a
 * small coral tooth mark; the section you are reading gets a coral line under
 * it. On phones a deep-blue sheet drops down from the top with large links
 * and the clinic's phone. The sheet sits outside the header (a blurred header
 * would trap a fixed child) and above the demo banner.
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
      <header className={cn("sticky top-0 z-40 transition-[background-color,box-shadow] duration-300", scrolled ? "bg-cr-shell/90 shadow-[0_1px_0_#e4ddd3] backdrop-blur-xl" : "bg-cr-shell")}>
        <div className="mx-auto flex h-[76px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
          <a href="#top" aria-label={name} className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cr-coral text-cr-deep">
              <ToothGlyph className="size-[18px]" />
            </span>
            <span className={cn("min-w-0 leading-tight transition-opacity duration-500", scrolled ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!scrolled}>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-[20px] font-semibold tracking-[-0.01em] text-cr-deep">{name}</span>
              <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-cr-sea">{label}</span>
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
                      "relative block whitespace-nowrap px-2.5 py-2 text-[14px] font-semibold transition after:absolute after:inset-x-2.5 after:bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-cr-coral after:transition-transform after:duration-300 xl:px-3 xl:after:inset-x-3",
                      current === l.href ? "text-cr-deep after:scale-x-100" : "text-cr-muted after:scale-x-0 hover:text-cr-deep hover:after:scale-x-100",
                    )}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <a href="#appointment" className="hidden items-center gap-2 rounded-full bg-cr-coral px-5 py-3 text-sm font-bold text-cr-deep transition hover:bg-cr-coral-2 sm:inline-flex">
              <CalendarCheck aria-hidden className="size-4" /> Book a visit
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="cr-menu"
              aria-label="Open menu"
              className="flex size-11 items-center justify-center rounded-full bg-cr-deep text-white lg:hidden"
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
          className={cn("absolute inset-0 bg-cr-deep/40 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        <div
          id="cr-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "absolute inset-x-0 top-0 flex max-h-[100svh] flex-col overflow-y-auto rounded-b-[36px] bg-cr-deep px-6 pb-8 pt-5 text-white transition-transform duration-500 ease-[cubic-bezier(.65,0,.25,1)]",
            open ? "translate-y-0" : "-translate-y-full",
          )}
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-[20px] font-semibold">{name}</span>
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
                  className={cn("flex min-h-[56px] items-center gap-3 font-display text-[24px] font-medium transition", current === l.href ? "text-cr-coral" : "text-white hover:text-cr-coral")}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-2">
            <a href="#appointment" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-cr-coral text-sm font-bold text-cr-deep">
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
