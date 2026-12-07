"use client";

import { ArrowRight, Palette, Pencil, Stethoscope } from "lucide-react";
import { ChosenDesignPanel, designInfo, type DesignPhotoUpload } from "@/components/design/DesignStudio";
import { cn } from "@/lib/cn";
import type { IntakeKind } from "@/lib/constants";
import { DESIGN_TYPE_FIELD, INTAKE_SECTIONS, NOT_SURE, hospitalCategoryFor, isShown, splitList, str, type FieldValue, type IntakeData, type IntakeDesignPhoto } from "@/lib/intake/form";
import { slugify } from "@/lib/slug";
import { designPhotoSource, photoGroupFromSlugs } from "@/templates/design-photos";
import { hospitalPhotoGroup } from "@/templates/shared/specialty-photos";
import { DesignPicker } from "./DesignPickers";
import { IntakeField, SectionCard } from "./IntakeFields";

const designFields = (kind: IntakeKind) => INTAKE_SECTIONS[kind].find((s) => s.key === "design")!.fields;

/**
 * Doctors answer their specialty on the design step, right after the design:
 * the design's photos follow it. The rest of the form leaves these out.
 */
export const DOCTOR_SPECIALTY_KEYS = ["specialty", "otherSpecialties", "systemOfMedicine", "systemOther"] as const;

/** Keys answered on the design step (the "what's missing" links open it). The specialty keys are doctors' only. */
export const DESIGN_STEP_KEYS = ["websiteDesign", "healthTips", "designDecision", ...DOCTOR_SPECIALTY_KEYS] as const;

const DOCTOR_SPECIALTY_FIELDS = INTAKE_SECTIONS.doctor.flatMap((s) => s.fields).filter((f) => (DOCTOR_SPECIALTY_KEYS as readonly string[]).includes(f.key));

/**
 * The photo set the design's stock photos follow, from the form's answers (as
 * on the website): a doctor's specialty, a hospital's type.
 */
export function intakePhotoGroup(kind: IntakeKind, data: IntakeData) {
  if (kind === "hospital") return hospitalPhotoGroup(hospitalCategoryFor(str(data.hospitalType)));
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

  const group = intakePhotoGroup(kind, data);
  const field = (f: (typeof fields)[number]) => (
    <IntakeField key={f.key} field={f} errKey={f.key} value={data[f.key] as FieldValue | undefined} error={errors[f.key]} onChange={(v) => onChange({ ...data, [f.key]: v })} context={data} />
  );
  // Doctors: the specialty, before the photos (they follow it).
  const specialty =
    kind === "doctor" ? (
      <div className="space-y-3">
        <div>
          <h4 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <Stethoscope className="size-5 text-lagoon" aria-hidden /> Your specialty
          </h4>
          <p className="mt-0.5 text-sm text-body/80">The design&apos;s photos follow it: a gynaecologist gets women&apos;s health photos, an orthopaedic surgeon bones and joints, and so on.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">{DOCTOR_SPECIALTY_FIELDS.filter((f) => isShown(f, data)).map(field)}</div>
      </div>
    ) : null;

  const options = (
    <div className="grid gap-4 sm:grid-cols-2">
      {others.map(field)}
    </div>
  );

  return (
    <div className="space-y-5">
      <SectionCard
        id="section-design"
        title={kind === "doctor" ? "Step 1 · Your website design and specialty" : "Step 1 · Choose your website design"}
        description={
          kind === "doctor"
            ? "Start with the look, then your specialty: the design's photos follow it, and you can keep or replace each one. Your visiting card comes in the same design. Not sure? Choose “Not decided” and we'll help you."
            : "Start with the look. Each design has its own photos, which you can keep or replace below, and your visiting card comes in the same design. Not sure? Choose “Not decided” and we'll help you."
        }
      >
        <fieldset disabled={disabled} className="min-w-0 space-y-5">
          <DesignPicker id="intake-websiteDesign" field={website} value={value} onChange={pick} context={data} />
          {value && value !== NOT_SURE && designInfo(kind, value) ? (
            <ChosenDesignPanel
              kind={kind}
              value={value}
              photos={photos}
              onPhotosChange={onPhotosChange}
              upload={upload}
              group={group}
              before={specialty}
              unmatchedHint={str(data.specialty) ? "Your specialty doesn't have its own photos yet: replace any of them with yours." : "Add your specialty above to see photos that suit it."}
              disabled={disabled}
            >
              {options}
            </ChosenDesignPanel>
          ) : (
            <>
              {specialty && <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">{specialty}</div>}
              {options}
            </>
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
  const source = info ? designPhotoSource(kind, value, intakePhotoGroup(kind, data)) : undefined;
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
        {kind === "doctor" && str(data.specialty) && (
          <p className="text-sm text-body/80">
            Specialty <strong className="text-ink">{str(data.specialty)}</strong>
            {source?.matched ? ` · ${source.label} photos` : ""}
          </p>
        )}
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
        <Pencil className="size-4" aria-hidden /> {info ? (kind === "doctor" ? "Change design, specialty or photos" : "Change design or photos") : kind === "doctor" ? "Choose a design and specialty" : "Choose a design"}
      </button>
    </section>
  );
}
