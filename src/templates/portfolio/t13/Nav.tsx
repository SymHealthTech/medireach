"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { Sprig } from "./Marks";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Chandan header: cream, with a thin olive line above it giving the clinic's
 * hours and phone (it scrolls away; the header stays). The name shows only
 * after scrolling (the hero already gives it). The section you are
 * reading gets a small turmeric dot. On phones an olive panel slides in from
 * the right; it sits outside the header (a blurred header would trap a
 * fixed child) and above the demo banner.
 */
export function Nav({ name, label, links, phone, note }: { name: string; label: string; links: NavLink[]; phone?: string; note?: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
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
      {(note || phone) && (
        <div className="hidden bg-cd-deep text-[13px] text-white/80 sm:block">
          <div className="mx-auto flex h-10 max-w-[1240px] items-center justify-between gap-6 px-6">
            <span className="flex min-w-0 items-center gap-2 truncate">
              <Sprig className="size-4 shrink-0 text-cd-turmeric" />
              <span className="truncate">{note}</span>
            </span>
            {phone && (
              <a href={`tel:+${phone}`} className="flex shrink-0 items-center gap-2 font-semibold text-white hover:text-cd-turmeric-2">
                <Phone aria-hidden className="size-3.5 text-cd-turmeric" /> {formatPhone(phone)}
              </a>
            )}
          </div>
        </div>
      )}
      <header className={cn("sticky top-0 z-40 bg-cd-paper/90 backdrop-blur-xl transition-shadow duration-500", scrolled && "shadow-[0_1px_0_rgb(60_45_20/0.1),0_12px_30px_-24px_rgb(60_45_20/0.5)]")}>
        <div className="mx-auto flex h-[76px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-cd-leaf-soft text-cd-olive ring-1 ring-cd-leaf/40">
              <Sprig className="size-[22px]" />
            </span>
            <span className={cn("min-w-0 leading-tight transition-opacity duration-500", scrolled ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!scrolled}>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-[19px] font-semibold tracking-[-0.01em] text-cd-deep">{name}</span>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[12px] font-semibold text-cd-clay">{label}</span>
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
                      "relative flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[14px] font-semibold transition xl:px-3.5",
                      current === l.href ? "text-cd-deep" : "text-cd-text/70 hover:text-cd-deep",
                    )}
                  >
                    <span aria-hidden className={cn("size-1.5 rounded-full bg-cd-turmeric transition", current === l.href ? "scale-100" : "scale-0")} />
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <a href="#appointment" className="hidden min-h-12 items-center gap-2 rounded-full bg-cd-olive px-5 text-sm font-bold text-white transition hover:bg-cd-deep sm:inline-flex">
              <CalendarCheck aria-hidden className="size-4 text-cd-turmeric-2" /> Book a visit
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="cd-menu"
              aria-label="Open menu"
              className="flex size-12 items-center justify-center rounded-full bg-cd-deep text-white lg:hidden"
            >
              <Menu aria-hidden className="size-5" />
            </button>
          </div>
        </div>
        <NavFit />
      </header>

      {/* Phone panel, sliding in from the right */}
      <div className={cn("fixed inset-0 z-[70] lg:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className={cn("absolute inset-0 bg-cd-deep/50 backdrop-blur-sm transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        <div
          id="cd-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "absolute inset-y-0 right-0 flex w-[88%] max-w-[400px] flex-col overflow-y-auto rounded-l-[32px] bg-cd-deep px-6 pb-8 pt-5 text-white transition-transform duration-500 ease-[cubic-bezier(.65,0,.25,1)]",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between">
            <Sprig className="size-7 text-cd-turmeric" />
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex size-11 items-center justify-center rounded-full bg-white/10">
              <X className="size-5" />
            </button>
          </div>
          <p className="mt-6 font-display text-[22px] font-semibold">{name}</p>
          <ul className="mt-5 space-y-1">
            {links.map((l, i) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn("flex min-h-[52px] items-center gap-4 rounded-2xl px-3 text-[19px] font-semibold transition", current === l.href ? "bg-white/10 text-cd-turmeric-2" : "text-white hover:bg-white/5")}
                >
                  <span aria-hidden className="w-6 text-[12px] font-bold tabular-nums text-white/40">{String(i + 1).padStart(2, "0")}</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto grid gap-2 pt-8">
            <a href="#appointment" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-cd-turmeric text-sm font-bold text-cd-deep">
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
