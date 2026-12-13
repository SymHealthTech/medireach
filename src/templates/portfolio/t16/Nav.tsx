"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { Mortar } from "./Marks";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Iris header: cream glass over the light hero, with the section you are
 * reading marked by a lavender pill. The doctor's name shows only after
 * scrolling (the hero already gives it), with a soft shadow. On phones an aubergine sheet slides down
 * from the top; it sits outside the header (a blurred header would trap a
 * fixed child) and above the demo banner.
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
      <header className={cn("sticky top-0 z-40 bg-ir-cream/85 backdrop-blur-xl transition-shadow duration-500", scrolled && "shadow-[0_1px_0_rgb(36_18_47/0.07),0_14px_30px_-24px_rgb(36_18_47/0.45)]")}>
        <div className="mx-auto flex h-[76px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ir-ink text-ir-calendula-2">
              <Mortar className="size-[22px]" />
            </span>
            <span className={cn("min-w-0 leading-tight transition-opacity duration-500", scrolled ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!scrolled}>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-[19px] font-semibold tracking-[-0.01em] text-ir-ink">{name}</span>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[12px] font-semibold text-ir-iris">{label}</span>
            </span>
          </a>
          <nav aria-label="Sections" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-0.5 rounded-full bg-ir-paper/70 p-1 ring-1 ring-ir-line">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-current={current === l.href ? "true" : undefined}
                    className={cn("block whitespace-nowrap rounded-full px-3 py-2 text-[13.5px] font-semibold transition xl:px-3.5", current === l.href ? "bg-ir-lilac text-ir-ink" : "text-ir-text/70 hover:text-ir-ink")}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <a href="#appointment" className="hidden min-h-12 items-center gap-2 rounded-full bg-ir-ink px-5 text-sm font-bold text-white transition hover:bg-ir-plum sm:inline-flex">
              <CalendarCheck aria-hidden className="size-4 text-ir-calendula-2" /> Book a visit
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="ir-menu"
              aria-label="Open menu"
              className="flex size-12 items-center justify-center rounded-full bg-ir-lilac text-ir-ink lg:hidden"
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
          className={cn("absolute inset-0 bg-ir-ink/50 backdrop-blur-sm transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        <div
          id="ir-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "absolute inset-x-0 top-0 max-h-[100svh] overflow-y-auto rounded-b-[32px] bg-ir-ink px-6 pb-8 pt-5 text-white transition-transform duration-500 ease-[cubic-bezier(.65,0,.25,1)]",
            open ? "translate-y-0" : "-translate-y-full",
          )}
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-3">
              <Mortar className="size-7 text-ir-calendula-2" />
              <span className="font-display text-[19px] font-semibold">{name}</span>
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex size-11 items-center justify-center rounded-full bg-white/10">
              <X className="size-5" />
            </button>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-2">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn("flex min-h-[52px] items-center rounded-2xl px-4 text-[16px] font-semibold transition", current === l.href ? "bg-ir-iris text-white" : "bg-white/[0.06] text-white hover:bg-white/10")}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid gap-2">
            <a href="#appointment" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-ir-calendula text-sm font-bold text-ir-ink">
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
