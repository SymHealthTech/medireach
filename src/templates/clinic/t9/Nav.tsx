"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarCheck, Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Frost header: a frosted bar with a hairline; small uppercase links, the
 * section in view underlined in mint. The clinic's name joins the logo once
 * the page scrolls (the hero already shows it). A full-height numbered menu
 * on graphite for phones.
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

  const solidBar = solid || open;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-all duration-300",
        open ? "border-white/10 bg-fr-ink" : solidBar ? "border-fr-line bg-fr-frost/85 backdrop-blur-md" : "border-transparent bg-fr-frost",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={44} height={44} className="size-11 shrink-0 rounded-lg object-cover" />
          ) : (
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-fr-ink text-base font-bold text-fr-mint">{initials}</span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !solidBar && "invisible opacity-0")}>
            <span data-fit-name className={cn("block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[16px] font-bold tracking-tight", open ? "text-white" : "text-fr-ink")}>{name}</span>
            {tagline && <span data-fit-name className={cn("block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[11px] font-semibold uppercase tracking-[0.12em]", open ? "text-fr-mint" : "text-fr-mint-2")}>{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn(
                    "relative block whitespace-nowrap px-3 py-2 text-[12.5px] font-bold uppercase tracking-[0.1em] transition-colors",
                    current === l.href ? "text-fr-ink" : "text-fr-ink/55 hover:text-fr-ink",
                  )}
                >
                  {l.label}
                  <span
                    aria-hidden
                    className={cn("absolute inset-x-3 -bottom-0.5 h-[3px] origin-left rounded-full bg-fr-mint transition-transform duration-300", current === l.href ? "scale-x-100" : "scale-x-0")}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-3">
          <a
            href="#appointment"
            className="hidden items-center gap-2 whitespace-nowrap rounded-md bg-fr-mint px-5 py-3 text-sm font-bold text-fr-ink transition hover:bg-fr-ink hover:text-fr-mint sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" strokeWidth={2} />
            Book a visit
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="fr-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className={cn(
              "flex size-11 items-center justify-center rounded-md ring-1 transition xl:hidden",
              open ? "bg-fr-mint text-fr-ink ring-fr-mint" : "bg-white text-fr-ink ring-fr-line hover:ring-fr-ink",
            )}
          >
            {open ? <X className="size-5" strokeWidth={2} /> : <Menu className="size-5" strokeWidth={2} />}
          </button>
        </div>
      </div>

      <div id="fr-menu" hidden={!open} className="h-[calc(100dvh-72px)] overflow-y-auto bg-fr-ink px-4 pb-8 pt-4 sm:px-6 xl:hidden">
        <ol className="divide-y divide-white/10 border-y border-white/10">
          {links.map((l, i) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-[60px] items-center gap-4 text-xl font-bold text-white">
                <span className="w-7 text-xs font-bold tabular-nums text-fr-mint">{String(i + 1).padStart(2, "0")}</span>
                {l.label}
                {!l.href.startsWith("#") && <ArrowUpRight aria-hidden className="ml-auto size-5 text-white/40" />}
              </a>
            </li>
          ))}
        </ol>
        <a href="#appointment" onClick={() => setOpen(false)} className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-md bg-fr-mint font-bold text-fr-ink">
          <CalendarCheck aria-hidden className="size-5" strokeWidth={2} />
          Book a visit
        </a>
      </div>
      <NavFit />
    </header>
  );
}
