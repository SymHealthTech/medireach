"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { doctorDesignCategory } from "@/lib/sample-designs";
import { DOCTOR_CATEGORIES, GENERAL_DOCTOR_CATEGORY, doctorCategory, doctorCategoryFor, type DoctorCategory } from "@/templates/doctor-categories";
import { DOCTOR_CATEGORY_ICONS } from "@/themes/icons";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const chip = (on: boolean) =>
  cn(
    "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors disabled:opacity-50",
    on ? "border-lagoon bg-lagoon text-white" : "border-line bg-surface text-body hover:border-lagoon/50 hover:text-ink",
  );

/**
 * The doctor's specialty, by the chosen design:
 * - a general physician / consultant design: the area first (women's
 *   health, children, heart…), then the specialty in it; the design's
 *   photos follow it.
 * - a design made for one category (gynaecologist…): the category is the
 *   design's, so only its specialties (subcategories) are offered, plus any
 *   others they also practise; the design keeps its own photos.
 * Used by Get started (step 1), the team's editor and the doctor's dashboard.
 */
export function SpecialtyChooser({
  design,
  primary,
  additional,
  onPrimary,
  onToggleAdditional,
  initialArea,
  available,
  disabled,
}: {
  /** The chosen design (slot key); "" or unknown = general. */
  design: string;
  /** Main specialty, by name. */
  primary: string;
  /** Other specialties, by name. */
  additional: readonly string[];
  onPrimary: (name: string, category: DoctorCategory) => void;
  onToggleAdditional: (name: string) => void;
  /** Area to open when no specialty is chosen yet (the category they looked at in the picker). */
  initialArea?: string;
  /** Only names the form can store (the editors: specialties in the master list). */
  available?: (name: string) => boolean;
  disabled?: boolean;
}) {
  const fixed = doctorDesignCategory(design);
  const general = fixed.value === GENERAL_DOCTOR_CATEGORY;
  const [area, setArea] = useState(() => (primary ? doctorCategoryFor(primary) : doctorCategory(initialArea) ? initialArea! : GENERAL_DOCTOR_CATEGORY));
  // A specialty chosen elsewhere (the dropdown below, the Practice step) opens its area.
  const [seen, setSeen] = useState(primary);
  if (primary !== seen) {
    setSeen(primary);
    if (primary) setArea(doctorCategoryFor(primary));
  }
  const category = general ? (doctorCategory(area) ?? fixed) : fixed;
  const ok = (name: string) => !available || available(name);
  const names = category.specialties.filter(ok);
  const others = names.filter((n) => !same(n, primary));
  // Specialties already added that aren't in this list stay visible (and removable).
  const extra = additional.filter((a) => !names.some((n) => same(n, a)));

  return (
    <div className="space-y-3">
      {general ? (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-body/70">Area of practice</p>
          <div role="group" aria-label="Area of practice" className="-mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible">
            {DOCTOR_CATEGORIES.filter((c) => c.specialties.some(ok)).map((c) => {
              const Icon = DOCTOR_CATEGORY_ICONS[c.icon];
              return (
                <button key={c.value} type="button" disabled={disabled} aria-pressed={c.value === category.value} onClick={() => setArea(c.value)} className={cn(chip(c.value === category.value), "shrink-0 snap-start")}>
                  <Icon className="size-3.5" strokeWidth={2} aria-hidden /> {c.area}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="rounded-lg bg-mist px-3 py-2 text-sm text-body">
          This design is made for <strong className="text-ink">{fixed.audience}</strong>s and keeps its own {fixed.area.toLowerCase()} photos. Choose your specialty within it, and add any others you also practise.
        </p>
      )}

      {names.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-body/70">{general ? `Your specialty in ${category.area.toLowerCase()}` : `Your specialty · ${fixed.label}`}</p>
          <div role="radiogroup" aria-label="Your specialty" className="flex flex-wrap gap-1.5">
            {names.map((name) => {
              const on = same(name, primary);
              return (
                <button key={name} type="button" role="radio" aria-checked={on} disabled={disabled} onClick={() => onPrimary(name, category)} className={chip(on)}>
                  {on && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {primary && (others.length > 0 || extra.length > 0) && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-body/70">
            Also practise <span className="font-normal normal-case tracking-normal">(optional)</span>
          </p>
          <div role="group" aria-label="Other specialties you practise" className="flex flex-wrap gap-1.5">
            {[...others, ...extra].map((name) => {
              const on = additional.some((a) => same(a, name));
              return (
                <button key={name} type="button" aria-pressed={on} disabled={disabled} onClick={() => onToggleAdditional(name)} className={chip(on)}>
                  {on ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <Plus className="size-3.5" aria-hidden />}
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
