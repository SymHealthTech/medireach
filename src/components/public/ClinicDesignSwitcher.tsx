"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Palette } from "lucide-react";
import { cn } from "@/lib/cn";
import { SITE_DESIGNS } from "@/templates/site-designs";

/**
 * Floating pill on demo clinic pages: one tap opens another clinic design
 * with its own demo clinic. Designs that aren't built yet show as "coming
 * soon". Rendered into <body> (like the doctor DesignSwitcher), bottom centre
 * on phones above the contact bar, bottom right on larger screens.
 */
export function ClinicDesignSwitcher({ current, kind = "clinic" }: { current: string; kind?: "clinic" | "hospital" }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  const designs = SITE_DESIGNS[kind];
  const noun = kind === "hospital" ? "Hospital" : "Clinic";
  const active = designs.find((d) => d.key === current) ?? designs[0]!;
  return createPortal(
    <nav
      aria-label={`${noun} designs`}
      className="fixed bottom-[calc(88px+env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-ink-900/95 py-1.5 pl-3 pr-1.5 text-paper shadow-lift ring-2 ring-marigold/60 backdrop-blur sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0"
    >
      <Palette aria-hidden className="size-4 shrink-0 text-marigold" strokeWidth={1.75} />
      <span className="mr-1 whitespace-nowrap text-xs font-semibold sm:text-sm">
        <span className="hidden sm:inline">{noun} design: </span>
        {active.name}
      </span>
      <ul className="flex items-center gap-1">
        {designs.map((d, i) => {
          const isActive = d.key === active.key;
          const cls = cn(
            "flex size-8 items-center justify-center rounded-full text-sm font-semibold transition",
            isActive ? "bg-marigold text-white" : d.ready ? "bg-paper/10 hover:bg-paper/20" : "cursor-not-allowed text-paper/35",
          );
          return (
            <li key={d.key}>
              {d.ready && d.sample ? (
                <Link href={`/sample/${kind}/${d.sample}`} aria-current={isActive ? "page" : undefined} aria-label={`${noun} design ${i + 1}: ${d.name}`} title={d.name} className={cls}>
                  {i + 1}
                </Link>
              ) : (
                <span aria-label={`${noun} design ${i + 1} (coming soon)`} title="Coming soon" className={cls}>
                  {i + 1}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>,
    document.body,
  );
}
