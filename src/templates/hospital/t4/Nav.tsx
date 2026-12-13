"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { CalendarCheck, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Serene Care header: transparent over the teal hero (white logo, links in a
 * glassy pill, red emergency button), then white with a soft shadow once the
 * page scrolls; the hospital's name joins the logo only then (the hero shows
 * it at the top). Phones get a full-height menu.
 */
export function Nav({
  name,
  tagline,
  logo,
  initials,
  links,
  emergencyPhone,
}: {
  name: string;
  tagline?: string;
  logo?: { url: string; alt: string };
  initials: string;
  links: NavLink[];
  emergencyPhone?: string;
}) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 40);
      const y = window.scrollY + 170;
      let active = "";
      for (const l of links) {
        if (!l.href.startsWith("#")) continue;
        const el = document.querySelector<HTMLElement>(l.href);
        if (el && el.getBoundingClientRect().top + window.scrollY <= y) active = l.href;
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
    <header className={cn("sticky top-0 z-40 transition-all duration-300", light ? "bg-white/95 shadow-[0_12px_30px_-20px_rgb(7_63_66/0.5)] backdrop-blur-md" : "bg-transparent")}>
      <div className="mx-auto flex h-[76px] max-w-[1280px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={46} height={46} className={cn("size-[46px] shrink-0 rounded-xl object-cover transition", !light && "ring-2 ring-white/40")} />
          ) : (
            <span
              className={cn("flex size-[46px] shrink-0 items-center justify-center rounded-xl text-lg font-extrabold", light ? "bg-tc-teal text-white" : "bg-white/15 text-white ring-1 ring-white/40")}
            >
              {initials}
            </span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !light && "invisible opacity-0")} aria-hidden={!light || undefined}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap text-[17px] font-extrabold leading-tight tracking-tight text-tc-deep max-lg:whitespace-normal sm:text-lg">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-xs font-semibold text-tc-muted">{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="ml-auto hidden xl:block">
          <ul className={cn("flex items-center rounded-full p-1 transition", light ? "bg-tc-foam ring-1 ring-tc-line" : "bg-white/10 ring-1 ring-white/20 backdrop-blur")}>
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn(
                    "block whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-semibold transition",
                    current === l.href ? (light ? "bg-tc-teal text-white" : "bg-white text-tc-deep") : light ? "text-tc-text/75 hover:text-tc-teal" : "text-white/85 hover:text-white",
                  )}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-3">
          {emergencyPhone && (
            <a
              href={`tel:+${emergencyPhone}`}
              aria-label="Call emergency"
              className="flex size-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-tc-red text-sm font-bold text-white shadow-[0_10px_22px_-10px_rgb(220_38_38/0.9)] transition hover:bg-tc-red-2 lg:w-auto lg:px-4"
            >
              <Phone aria-hidden className="size-4" strokeWidth={2.4} />
              <span className="hidden tabular-nums lg:inline">{formatPhone(emergencyPhone)}</span>
            </a>
          )}
          <a
            href="#appointment"
            className="hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-tc-amber px-5 text-sm font-bold text-tc-deep transition hover:-translate-y-0.5 hover:bg-tc-amber-2 sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" strokeWidth={2.2} />
            Book appointment
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="tc-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className={cn("flex size-11 items-center justify-center rounded-full transition xl:hidden", light ? "text-tc-deep hover:bg-tc-foam" : "text-white hover:bg-white/10")}
          >
            {open ? <X className="size-6" strokeWidth={2} /> : <Menu className="size-6" strokeWidth={2} />}
          </button>
        </div>
      </div>

      <div id="tc-menu" hidden={!open} className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-tc-line bg-white px-4 pb-6 pt-2 xl:hidden">
        <ul className="divide-y divide-tc-line">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className={cn("flex min-h-12 items-center text-lg font-bold", current === l.href ? "text-tc-teal" : "text-tc-deep")}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <a href="#appointment" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-tc-amber font-bold text-tc-deep">
            <CalendarCheck aria-hidden className="size-5" strokeWidth={2} />
            Book appointment
          </a>
          {emergencyPhone && (
            <a href={`tel:+${emergencyPhone}`} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-tc-red font-bold text-white">
              <Phone aria-hidden className="size-5" strokeWidth={2} />
              Emergency 24×7
            </a>
          )}
        </div>
      </div>
      <NavFit />
    </header>
  );
}
