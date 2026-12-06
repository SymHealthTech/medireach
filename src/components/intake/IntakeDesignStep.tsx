"use client";

import { ArrowRight, Palette, Pencil } from "lucide-react";
import { ChosenDesignPanel, designInfo, type DesignPhotoUpload } from "@/components/design/DesignStudio";
import { cn } from "@/lib/cn";
import type { IntakeKind } from "@/lib/constants";
import { DESIGN_TYPE_FIELD, INTAKE_SECTIONS, NOT_SURE, splitList, str, type FieldValue, type IntakeData, type IntakeDesignPhoto } from "@/lib/intake/form";
import { slugify } from "@/lib/slug";
import { photoGroupFromSlugs } from "@/templates/design-photos";
import { DesignPicker } from "./DesignPickers";
import { IntakeField, SectionCard } from "./IntakeFields";

const designFields = (kind: IntakeKind) => INTAKE_SECTIONS[kind].find((s) => s.key === "design")!.fields;

/** Keys answered on the design step (the "what's missing" links open it). */
export const DESIGN_STEP_KEYS = ["websiteDesign", "healthTips", "designDecision"] as const;

/** A doctor's specialty photo set from the form's answers (the design photos follow it, as on the website). */
export function intakePhotoGroup(kind: IntakeKind, data: IntakeData) {
  if (kind !== "doctor") return undefined;
  const slugs = [str(data.specialty), ...splitList(data.otherSpecialties)].filter(Boolean).map(slugify);
  return photoGroupFromSlugs(slugs, str(data.systemOfMedicine));
}

/**
 * Get started, step 1: the website design comes first, because each design
 * has its own photos (shown right away to keep or replace) and can need
 * different details. The rest of the form opens after "Continue".
 */
export function IntakeDesignStep({
  kind,
  data,
  onChange,
  photos,
  onPhotosChange,
  upload,
  errors,
  disabled,
  onContinue,
}: {
  kind: IntakeKind;
  data: IntakeData;
  onChange: (next: IntakeData) => void;
  photos: IntakeDesignPhoto[];
  onPhotosChange: (next: IntakeDesignPhoto[]) => void;
  upload: DesignPhotoUpload;
  errors: Record<string, string>;
  disabled?: boolean;
  onContinue: () => void;
}) {
  const fields = designFields(kind);
  const website = fields.find((f) => f.key === "websiteDesign")!;
  const others = fields.filter((f) => f.key !== "websiteDesign");
  const value = str(data.websiteDesign);

  const pick = (v: string, type?: string) => {
    const next: IntakeData = { ...data, websiteDesign: v };
    // Picked under a clinic or hospital type: that is their type too, unless they already chose one.
    if (kind !== "doctor" && type && !str(data[DESIGN_TYPE_FIELD[kind]])) next[DESIGN_TYPE_FIELD[kind]] = type;
    onChange(next);
  };

  const options = (
    <div className="grid gap-4 sm:grid-cols-2">
      {others.map((f) => (
        <IntakeField key={f.key} field={f} errKey={f.key} value={data[f.key] as FieldValue | undefined} error={errors[f.key]} onChange={(v) => onChange({ ...data, [f.key]: v })} context={data} />
      ))}
    </div>
  );

  return (
    <div className="space-y-5">
      <SectionCard
        id="section-design"
        title="Step 1 · Choose your website design"
        description="Start with the look. Each design has its own photos, which you can keep or replace below, and your visiting card comes in the same design. Not sure? Choose “Not decided” and we'll help you."
      >
        <fieldset disabled={disabled} className="min-w-0 space-y-5">
          <DesignPicker id="intake-websiteDesign" field={website} value={value} onChange={pick} context={data} />
          {value && value !== NOT_SURE && designInfo(kind, value) ? (
            <ChosenDesignPanel kind={kind} value={value} photos={photos} onPhotosChange={onPhotosChange} upload={upload} group={intakePhotoGroup(kind, data)} disabled={disabled}>
              {options}
            </ChosenDesignPanel>
          ) : (
            options
          )}
        </fieldset>
      </SectionCard>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex min-h-12 items-center gap-2 rounded-[10px] bg-ink px-6 font-semibold text-white transition hover:bg-ink/85 active:scale-[.98]"
        >
          {value ? "Continue to your details" : "Continue without choosing"} <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** At the top of the form: the chosen design, with a button back to step 1. */
export function IntakeDesignSummary({ kind, data, photos, onChangeDesign, className }: { kind: IntakeKind; data: IntakeData; photos: IntakeDesignPhoto[]; onChangeDesign: () => void; className?: string }) {
  const value = str(data.websiteDesign);
  const info = value ? designInfo(kind, value) : undefined;
  const own = photos.filter((p) => p.design === value).length;
  return (
    <section
      id="section-design-summary"
      aria-label="Your website design"
      className={cn("flex flex-col gap-3 rounded-2xl border border-lagoon/25 bg-lagoon/5 p-4 animate-in fade-in-0 slide-in-from-top-2 duration-500 sm:flex-row sm:items-center", className)}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-lagoon shadow-sm">
        <Palette className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-lagoon">Your website design</p>
        <p className="font-display text-lg font-semibold text-ink">{info?.name ?? "Not decided yet"}</p>
        <p className="text-sm text-body/80">
          {info
            ? own
              ? `${own} of the design's photos replaced with yours.`
              : "With the design's own photos. You can replace them any time."
            : "We'll help you choose. You can pick one any time."}
        </p>
      </div>
      {info?.swatches && (
        <span className="hidden -space-x-1.5 sm:flex">
          {info.swatches.map((c) => (
            <span key={c} aria-hidden className="size-6 rounded-full border-2 border-white shadow-sm" style={{ background: c }} />
          ))}
        </span>
      )}
      <button
        type="button"
        onClick={onChangeDesign}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] border border-lagoon/40 bg-surface px-4 text-sm font-semibold text-lagoon hover:bg-lagoon/5"
      >
        <Pencil className="size-4" aria-hidden /> {info ? "Change design or photos" : "Choose a design"}
      </button>
    </section>
  );
}
