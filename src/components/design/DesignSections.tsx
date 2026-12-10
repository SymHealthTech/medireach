"use client";

import { LayoutList, Lock, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { designSections, hiddenFor, setSectionHidden, showAllSections, TIPS_SECTION, type DesignSection, type SectionKind } from "@/templates/design-sections";
import { designInfo } from "./DesignStudio";

/**
 * "Sections on your website": every section of the chosen design in page
 * order, each with a switch. Hidden sections (and their menu links) are left
 * off the website; locked ones (top of the page, contact, timings, safety
 * notes) always show. The miniature page beside the list folds hidden
 * sections away as they are switched off. Used by Get started, the team's
 * editors and the owner's dashboard; choices are kept per design.
 */
export function DesignSectionsPanel({
  kind,
  design,
  hidden,
  onChange,
  tips,
  disabled,
  className,
  heading = true,
}: {
  kind: SectionKind;
  design: string;
  /** Hidden sections of every design ("t17:faq"). */
  hidden: readonly string[];
  onChange: (next: string[]) => void;
  /** Doctors: Health tips have their own switch. */
  tips?: { shown: boolean; onChange: (shown: boolean) => void };
  disabled?: boolean;
  className?: string;
  /** Its own title and intro (off where the page already has them). */
  heading?: boolean;
}) {
  const sections = designSections(kind, design);
  const info = design ? designInfo(kind, design) : undefined;
  if (!info || !sections.length) {
    return (
      <p className={cn("flex items-start gap-2 rounded-xl bg-mist px-4 py-3 text-sm text-body", className)}>
        <LayoutList className="mt-0.5 size-4 shrink-0 text-lagoon" aria-hidden />
        {design ? "This design shows every section that has content." : "Choose a design first: each design has its own sections, and you can hide the ones you don't want."}
      </p>
    );
  }

  const off = new Set(hiddenFor(hidden, design));
  const isShown = (s: DesignSection) => (s.id === TIPS_SECTION && kind === "doctor" && tips ? tips.shown : !off.has(s.id));
  const toggle = (s: DesignSection, show: boolean) => {
    if (s.locked || disabled) return;
    if (s.id === TIPS_SECTION && kind === "doctor" && tips) return tips.onChange(show);
    onChange(setSectionHidden(hidden, design, s.id, !show));
  };
  const shownCount = sections.filter(isShown).length;
  const anyHidden = sections.some((s) => !s.locked && !isShown(s));
  const [c1, c2] = info.swatches ?? ["#0E7C7B", "#F2994A"];

  return (
    <section
      aria-label={`Sections of the ${info.name} design`}
      // Inside a card (no heading of its own) it needs no box of its own: more room on phones.
      className={cn(heading && "rounded-2xl border border-lagoon/25 bg-gradient-to-b from-lagoon/[0.05] to-transparent p-4 sm:p-5", className)}
    >
      <div className={cn("flex flex-wrap items-start gap-3", heading ? "justify-between" : "justify-end")}>
        <div className={cn("min-w-0", !heading && "hidden")}>
          <h4 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <LayoutList className="size-5 text-lagoon" aria-hidden /> Sections on your website
          </h4>
          <p className="mt-0.5 text-sm text-body/80">
            The <strong className="text-ink">{info.name}</strong> design, top to bottom. Switch off any section you don&apos;t want; its menu link goes too. You can change this any time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span aria-live="polite" className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink shadow-sm ring-1 ring-line">
            {shownCount} of {sections.length} shown
          </span>
          {anyHidden && !disabled && (
            <button
              type="button"
              onClick={() => {
                onChange(showAllSections(hidden, design));
                if (tips && !tips.shown) tips.onChange(true);
              }}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-lagoon hover:bg-lagoon/5"
            >
              <RotateCcw className="size-3.5" aria-hidden /> Show all
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_170px]">
        <ol key={design} className="min-w-0 space-y-2 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
          {sections.map((s, i) => {
            const on = isShown(s);
            const id = `section-switch-${s.id}`;
            return (
              <li
                key={s.id}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border px-2.5 py-2.5 transition-all duration-300 sm:gap-3 sm:px-3",
                  on ? "border-line bg-surface" : "border-dashed border-line bg-paper/60",
                )}
              >
                <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-300", on ? "bg-lagoon/10 text-lagoon" : "bg-mist text-body/50")}>
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <label htmlFor={id} className={cn("block text-sm font-semibold transition-colors duration-300", on ? "text-ink" : "text-body/55 line-through decoration-body/30")}>
                    {s.label}
                  </label>
                  {(s.hint || (s.needs && on)) && (
                    <p className="text-xs leading-snug text-body/70">
                      {s.hint}
                      {s.needs && on ? <span className="text-body/60">{s.hint ? " · " : ""}Shows once you add {s.needs}</span> : null}
                    </p>
                  )}
                </div>
                {s.locked ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-mist px-2.5 py-1 text-[11px] font-semibold text-body/75" title="This section always shows">
                    <Lock className="size-3" aria-hidden /> Always<span className="hidden sm:inline"> shown</span>
                  </span>
                ) : (
                  <button
                    id={id}
                    type="button"
                    role="switch"
                    aria-checked={on}
                    disabled={disabled}
                    onClick={() => toggle(s, !on)}
                    className={cn(
                      "group inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full p-1 text-xs min-[420px]:pr-3 font-semibold ring-1 transition-colors duration-300 disabled:opacity-50",
                      on ? "bg-lagoon/10 text-lagoon ring-lagoon/30 hover:bg-lagoon/15" : "bg-surface text-body/70 ring-line hover:ring-ink/30",
                    )}
                  >
                    <span aria-hidden className={cn("relative inline-block h-5 w-9 shrink-0 rounded-full transition-colors duration-300", on ? "bg-lagoon" : "bg-line")}>
                      <span className={cn("absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition-transform duration-300", on ? "translate-x-4" : "translate-x-0")} />
                    </span>
                    <span className="hidden min-[420px]:inline">{on ? "Shown" : "Hidden"}</span>
                  </button>
                )}
              </li>
            );
          })}
        </ol>

        {/* The page in miniature: hidden sections fold away. */}
        <div aria-hidden className="hidden lg:block">
          <div className="sticky top-24 overflow-hidden rounded-xl border border-line bg-white p-2 shadow-soft">
            <div className="mb-1.5 flex gap-1">
              {[0, 1, 2].map((d) => (
                <span key={d} className="size-1.5 rounded-full bg-line" />
              ))}
            </div>
            <div className="space-y-1">
              {sections.map((s, i) => {
                const on = isShown(s);
                const first = i === 0;
                return (
                  <div key={s.id} className={cn("grid transition-[grid-template-rows,opacity,margin] duration-500 ease-out", on ? "grid-rows-[1fr] opacity-100" : "-my-0.5 grid-rows-[0fr] opacity-0")}>
                    <div className="overflow-hidden">
                      <div
                        className="flex flex-col justify-center gap-1 rounded px-1.5"
                        style={{ height: first ? 44 : 20, background: first ? c1 : i % 2 ? `${c2}22` : `${c1}10` }}
                      >
                        <span className="block h-1 w-1/2 rounded-full" style={{ background: first ? "rgba(255,255,255,.8)" : `${c1}70` }} />
                        {first && <span className="block h-1 w-1/3 rounded-full bg-white/50" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="mt-2 text-center text-[11px] text-body/60">Your page, in miniature</p>
        </div>
      </div>
    </section>
  );
}
