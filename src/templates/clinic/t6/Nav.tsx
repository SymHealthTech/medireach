"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Velvet header: white type on the ink hero, then a solid ink bar with a
 * fine champagne line once the page scrolls (the clinic's name joins the
 * logo then; the hero already shows it). A champagne dot marks the section
 * in view; a full-height ink menu on phones.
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
        "sticky top-0 z-40 text-white transition-all duration-300",
        solidBar ? "border-b border-vv-gold/30 bg-vv-ink/95 backdrop-blur-md" : "border-b border-white/10 bg-vv-ink",
      )}
    >
      <div className="mx-auto flex h-[76px] max-w-[1320px] items-center gap-4 px-4 sm:px-6 lg:px-10">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={44} height={44} className="size-11 shrink-0 rounded-full object-cover ring-1 ring-vv-gold/50" />
          ) : (
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full font-display text-lg italic text-vv-gold ring-1 ring-vv-gold/50">{initials}</span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !solidBar && "invisible opacity-0")}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[17px] font-medium tracking-tight">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[10px] font-semibold uppercase tracking-[0.22em] text-vv-gold">{tagline}</span>}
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
                    "relative flex items-center gap-2 whitespace-nowrap px-3 py-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/70 transition-colors hover:text-white",
                    current === l.href && "!text-white",
                  )}
                >
                  <span aria-hidden className={cn("size-1 rounded-full bg-vv-gold transition-opacity duration-300", current === l.href ? "opacity-100" : "opacity-0")} />
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-4">
          <a
            href="#appointment"
            className="hidden min-h-11 items-center whitespace-nowrap border border-vv-gold px-5 text-[12px] font-semibold uppercase tracking-[0.18em] text-vv-gold transition hover:bg-vv-gold hover:text-vv-ink sm:inline-flex"
          >
            Book a consultation
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="vv-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-11 items-center justify-center rounded-full ring-1 ring-white/25 transition hover:bg-white/10 xl:hidden"
          >
            {open ? <X className="size-5" strokeWidth={1.75} /> : <Menu className="size-5" strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      <div id="vv-menu" hidden={!open} className="h-[calc(100dvh-76px)] overflow-y-auto bg-vv-ink px-4 pb-8 pt-4 sm:px-6 xl:hidden">
        <ul>
          {links.map((l, i) => (
            <li key={l.href} className="border-b border-white/10">
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn("flex min-h-14 items-baseline gap-4 text-2xl font-light", current === l.href ? "text-vv-gold" : "text-white")}
              >
                <span className="w-6 text-xs font-semibold tabular-nums text-vv-gold">{String(i + 1).padStart(2, "0")}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#appointment"
          onClick={() => setOpen(false)}
          className="mt-6 flex min-h-12 items-center justify-center bg-vv-gold text-sm font-semibold uppercase tracking-[0.18em] text-vv-ink"
        >
          Book a consultation
        </a>
      </div>
      <NavFit />
    </header>
  );
}
