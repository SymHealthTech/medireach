"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { CalendarCheck, Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Bright Care header: transparent over the hero photos (logo only, since the
 * hero shows the name), then a white bar with the logo and name once the page
 * scrolls. Highlights the section in view; full-width menu on phones.
 */
export function Nav({ name, tagline, logo, initials, links }: { name: string; tagline?: string; logo?: { url: string; alt: string }; initials: string; links: NavLink[] }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 40);
      const y = window.scrollY + 160;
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
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const light = solid || open;

  return (
    <header className={cn("sticky top-0 z-40 transition-all duration-300", light ? "bg-white/95 shadow-[0_10px_30px_-14px_rgb(14_42_90/0.3)] backdrop-blur-md" : "bg-transparent")}>
      <div className="mx-auto flex h-[76px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={48} height={48} className={cn("size-11 shrink-0 rounded-xl object-cover transition", light ? "shadow-sm ring-1 ring-bc-line" : "ring-2 ring-white/70")} />
          ) : (
            <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold transition", light ? "bg-bc-blue text-white" : "bg-white/15 text-white ring-1 ring-white/50 backdrop-blur")}>
              {initials}
            </span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !light && "invisible opacity-0")}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-base font-extrabold tracking-tight text-bc-navy sm:text-lg">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-xs font-semibold text-bc-blue">{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn(
                    "relative rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                    light ? "text-bc-text/80 hover:text-bc-navy" : "text-white/85 hover:text-white",
                    current === l.href && (light ? "!text-bc-blue" : "!text-white"),
                  )}
                >
                  {l.label}
                  <span aria-hidden className={cn("absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-bc-coral transition-transform duration-300", current === l.href ? "scale-x-100" : "scale-x-0")} />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-3">
          <a
            href="#appointment"
            className="hidden items-center gap-2 rounded-full bg-bc-coral px-5 py-2.5 text-sm font-bold text-white shadow-[0_12px_24px_-12px_rgb(244_93_72/0.9)] transition hover:-translate-y-0.5 hover:bg-bc-coral-2 sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" strokeWidth={2.2} />
            Book appointment
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="bc-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className={cn("flex size-11 items-center justify-center rounded-xl transition xl:hidden", light ? "text-bc-navy hover:bg-bc-sky" : "text-white hover:bg-white/10")}
          >
            {open ? <X className="size-6" strokeWidth={2} /> : <Menu className="size-6" strokeWidth={2} />}
          </button>
        </div>
      </div>

      <div id="bc-menu" hidden={!open} className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-bc-line bg-white px-4 pb-6 pt-2 xl:hidden">
        <ul className="divide-y divide-bc-line">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className={cn("flex min-h-12 items-center text-base font-semibold", current === l.href ? "text-bc-blue" : "text-bc-navy")}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#appointment" onClick={() => setOpen(false)} className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-bc-coral font-bold text-white">
          <CalendarCheck aria-hidden className="size-5" strokeWidth={2} />
          Book appointment
        </a>
      </div>
      <NavFit />
    </header>
  );
}
