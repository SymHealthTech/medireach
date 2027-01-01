"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CalendarCheck, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { ToothGlyph } from "./Marks";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Zest header: a chalk bar with a lime tooth mark beside the doctor's name;
 * the section you are reading gets a lime pill. On phones a near-black
 * panel slides in from the right with large links and the clinic's phone.
 * The panel sits outside the header (a blurred header would trap a fixed
 * child) and above the demo banner.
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
      <header className={cn("sticky top-0 z-40 transition-[background-color,box-shadow] duration-300", scrolled ? "bg-zs-chalk/90 shadow-[0_1px_0_#dde2d3] backdrop-blur-xl" : "bg-zs-chalk")}>
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
          <a href="#top" aria-label={name} className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-zs-lime text-zs-ink">
              <ToothGlyph className="size-5" />
            </span>
            <span className={cn("min-w-0 leading-tight transition-opacity duration-500", scrolled ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!scrolled}>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[17px] font-extrabold tracking-[-0.02em] text-zs-ink">{name}</span>
              <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-zs-leaf">{label}</span>
            </span>
          </a>
          <nav aria-label="Sections" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-0.5 rounded-full bg-white p-1 ring-1 ring-zs-line">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-current={current === l.href ? "true" : undefined}
                    className={cn(
                      "block whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-semibold transition xl:px-3.5 xl:text-sm",
                      current === l.href ? "bg-zs-lime text-zs-ink" : "text-zs-muted hover:text-zs-ink",
                    )}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <a href="#appointment" className="hidden items-center gap-2 rounded-full bg-zs-ink px-5 py-3 text-sm font-semibold text-zs-lime transition hover:bg-zs-ink-2 sm:inline-flex">
              <CalendarCheck aria-hidden className="size-4" /> Book a visit
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="zs-menu"
              aria-label="Open menu"
              className="flex size-11 items-center justify-center rounded-full bg-zs-ink text-zs-lime lg:hidden"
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
          className={cn("absolute inset-0 bg-zs-ink/50 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        <div
          id="zs-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "absolute inset-y-0 right-0 flex w-[min(92vw,420px)] flex-col overflow-y-auto rounded-l-[32px] bg-zs-ink px-6 pb-8 pt-5 text-white transition-transform duration-500 ease-[cubic-bezier(.65,0,.25,1)]",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.16em] text-zs-lime">
              <ToothGlyph className="size-4" /> {label}
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex size-11 items-center justify-center rounded-full bg-white/10">
              <X className="size-5" />
            </button>
          </div>
          <ul className="mt-6 space-y-1.5">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "group flex min-h-[58px] items-center justify-between rounded-[18px] px-4 text-[22px] font-bold tracking-[-0.02em] transition",
                    current === l.href ? "bg-zs-lime text-zs-ink" : "bg-white/[0.06] hover:bg-white/10",
                  )}
                >
                  {l.label}
                  <ArrowRight aria-hidden className="size-5 opacity-50 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto grid gap-2 pt-8">
            <a href="#appointment" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-zs-lime text-sm font-bold text-zs-ink">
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
