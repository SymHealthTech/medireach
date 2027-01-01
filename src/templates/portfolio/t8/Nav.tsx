"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarCheck, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Terra header: a stone bar with the doctor's name in bold and a spaced
 * "Dermatology" label, both shown only after scrolling (the hero already
 * gives the name); a terracotta dot marks the section you are reading.
 * On phones a charcoal sheet drops from the top with large numbered links
 * and the clinic's phone.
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
      <header className={cn("sticky top-0 z-40 border-b transition-[background-color,border-color] duration-300", scrolled ? "border-tr-line bg-tr-stone/90 backdrop-blur-xl" : "border-transparent bg-tr-stone")}>
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
          <a href="#top" aria-hidden={!scrolled} tabIndex={scrolled ? undefined : -1} className={cn("min-w-0 leading-tight transition-opacity duration-500", scrolled ? "opacity-100" : "pointer-events-none opacity-0")}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[18px] font-bold tracking-[-0.02em] text-tr-ink">{name}</span>
            <span className="mt-0.5 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.24em] text-tr-clay">
              <span aria-hidden className="h-px w-4 bg-tr-clay" />
              {label}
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
                      "flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-semibold transition xl:px-3 xl:text-sm",
                      current === l.href ? "text-tr-ink" : "text-tr-muted hover:text-tr-ink",
                    )}
                  >
                    <span aria-hidden className={cn("size-1.5 rounded-full bg-tr-clay transition-transform duration-300", current === l.href ? "scale-100" : "scale-0")} />
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <a href="#appointment" className="hidden items-center gap-2 rounded-full bg-tr-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-tr-clay sm:inline-flex">
              <CalendarCheck aria-hidden className="size-4" /> Book a visit
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="tr-menu"
              aria-label="Open menu"
              className="flex h-11 items-center gap-2 rounded-full border border-tr-line bg-white px-4 text-sm font-semibold text-tr-ink lg:hidden"
            >
              <Menu aria-hidden className="size-4" /> Menu
            </button>
          </div>
        </div>
        <NavFit />
      </header>

      {/* Phone sheet, dropping from the top */}
      <div className={cn("fixed inset-0 z-50 lg:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className={cn("absolute inset-0 bg-tr-ink/40 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        <div
          id="tr-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "absolute inset-x-0 top-0 flex max-h-[100svh] flex-col overflow-y-auto rounded-b-[28px] bg-tr-ink px-5 pb-7 pt-4 text-white transition-transform duration-500 ease-[cubic-bezier(.65,0,.25,1)]",
            open ? "translate-y-0" : "-translate-y-full",
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.24em] text-tr-clay-soft">{label}</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex size-11 items-center justify-center rounded-full bg-white/10">
              <X className="size-5" />
            </button>
          </div>
          <ul className="mt-4">
            {links.map((l, i) => (
              <li key={l.href} className="border-b border-white/10">
                <a href={l.href} onClick={() => setOpen(false)} className="group flex min-h-[56px] items-baseline gap-4 text-[24px] font-bold tracking-[-0.02em]">
                  <span className="w-7 text-xs font-bold tabular-nums text-tr-clay">{String(i + 1).padStart(2, "0")}</span>
                  <span className={cn("flex-1", current === l.href && "text-tr-clay-soft")}>{l.label}</span>
                  <ArrowUpRight aria-hidden className="size-5 self-center text-white/30 transition group-hover:text-white" />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <a href="#appointment" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-tr-clay text-sm font-semibold text-white">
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
