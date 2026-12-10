"use client";

import { useState } from "react";
import { ArrowRight, ChevronDown, Palette, Pencil, Stethoscope } from "lucide-react";
import { ChosenDesignPanel, designInfo, type DesignPhotoUpload } from "@/components/design/DesignStudio";
import { cn } from "@/lib/cn";
import type { IntakeKind } from "@/lib/constants";
import { DESIGN_TYPE_FIELD, INTAKE_SECTIONS, NOT_SURE, hospitalCategoryFor, isShown, splitList, str, type FieldValue, type IntakeData, type IntakeDesignPhoto } from "@/lib/intake/form";
import { slugify } from "@/lib/slug";
import { designPhotoSource, photoGroupFromSlugs } from "@/templates/design-photos";
import { DOCTOR_CATEGORIES, GENERAL_DOCTOR_CATEGORY, doctorCategory, doctorCategoryFor, type DoctorCategory } from "@/templates/doctor-categories";
import { doctorDesignCategory, doctorDesignPhotoGroup } from "@/lib/sample-designs";
import { SpecialtyChooser } from "@/components/design/SpecialtyChooser";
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
export const DESIGN_STEP_KEYS = ["websiteDesign", "designCategory", "designDecision", ...DOCTOR_SPECIALTY_KEYS] as const;

/** Keys answered on the Sections step (which sections the website shows; doctors' health tips). */
export const SECTION_STEP_KEYS = ["hiddenSections", "healthTips"] as const;

const DOCTOR_SPECIALTY_FIELDS = INTAKE_SECTIONS.doctor.flatMap((s) => s.fields).filter((f) => (DOCTOR_SPECIALTY_KEYS as readonly string[]).includes(f.key));

/**
 * The photo set the design's stock photos follow, from the form's answers (as
 * on the website): a doctor's specialty, a hospital's type.
 */
export function intakePhotoGroup(kind: IntakeKind, data: IntakeData) {
  if (kind === "hospital") return hospitalPhotoGroup(hospitalCategoryFor(str(data.hospitalType)));
  if (kind !== "doctor") return undefined;
  const slugs = [str(data.specialty), ...splitList(data.otherSpecialties)].filter(Boolean).map(slugify);
  // General designs follow the specialty; a design made for a category keeps that category's photos.
  return doctorDesignPhotoGroup(str(data.websiteDesign), photoGroupFromSlugs(slugs, str(data.systemOfMedicine)));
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
  onEditPhotos,
}: {
  kind: IntakeKind;
  data: IntakeData;
  onChange: (next: IntakeData) => void;
  photos: IntakeDesignPhoto[];
  onPhotosChange: (next: IntakeDesignPhoto[]) => void;
  upload: DesignPhotoUpload;
  errors: Record<string, string>;
  disabled?: boolean;
  /** A "Continue" button under the step (Get started draws its own step buttons). */
  onContinue?: () => void;
  /** Opens the Photos step (the photos are kept or replaced there). */
  onEditPhotos?: () => void;
}) {
  const fields = designFields(kind);
  const website = fields.find((f) => f.key === "websiteDesign")!;
  // The category is set by the picker's chips, not typed; sections and health tips have their own step.
  const others = fields.filter((f) => f.key !== "websiteDesign" && f.key !== "designCategory" && !(SECTION_STEP_KEYS as readonly string[]).includes(f.key));
  const value = str(data.websiteDesign);

  const pick = (v: string, type?: string) => {
    const next: IntakeData = { ...data, websiteDesign: v };
    // Picked under a clinic or hospital type: that is their type too, unless they already chose one.
    if (kind !== "doctor" && type && !str(data[DESIGN_TYPE_FIELD[kind]])) next[DESIGN_TYPE_FIELD[kind]] = type;
    if (kind === "doctor" && type) Object.assign(next, categoryAnswers(type));
    onChange(next);
  };

  // Doctors: the category they open is kept with the form (the team sees which specialty design they wait for).
  const openCategory = (type: string) => {
    if (kind === "doctor" && type !== str(data.designCategory)) onChange({ ...data, designCategory: type });
  };

  /** A design picked under a specialty category fills an empty specialty and system of medicine from it. */
  function categoryAnswers(type: string): IntakeData {
    const c = doctorCategory(type);
    const out: IntakeData = { designCategory: type };
    if (!c || c.value === GENERAL_DOCTOR_CATEGORY) return out;
    if (!str(data.specialty) && c.specialties[0]) out.specialty = c.specialties[0];
    if (!str(data.systemOfMedicine) && c.system) out.systemOfMedicine = c.system;
    return out;
  }

  // The chooser: the main specialty and the others they practise (a comma list in the form).
  const additional = splitList(data.otherSpecialties);
  const choosePrimary = (name: string, c: DoctorCategory) => {
    const next: IntakeData = { ...data, specialty: name, otherSpecialties: additional.filter((a) => a.toLowerCase() !== name.toLowerCase()).join(", ") };
    if (c.system && !str(data.systemOfMedicine)) next.systemOfMedicine = c.system;
    onChange(next);
  };
  // Names the chooser lists; anything else was typed, so the typing fields stay open.
  const listed = (n: string) => DOCTOR_CATEGORIES.some((c) => c.specialties.some((x) => x.toLowerCase() === n.toLowerCase()));
  // Opened by them (or by a typed answer) it stays open while they type.
  const [typedShown, setTypedShown] = useState(false);
  const typedOpen = Boolean(errors.specialty || errors.otherSpecialties || (str(data.specialty) && !listed(str(data.specialty))) || additional.some((a) => !listed(a)));
  const toggleAdditional = (name: string) => {
    const on = additional.some((a) => a.toLowerCase() === name.toLowerCase());
    onChange({ ...data, otherSpecialties: (on ? additional.filter((a) => a.toLowerCase() !== name.toLowerCase()) : [...additional, name]).join(", ") });
  };

  const group = intakePhotoGroup(kind, data);
  const change = (key: string, v: FieldValue) => {
    const next: IntakeData = { ...data, [key]: v };
    // A new specialty (or system) moves the design picker to its category; keep the stored one in step.
    if (kind === "doctor" && (key === "specialty" || key === "systemOfMedicine")) {
      const was = doctorCategoryFor(str(data.specialty), str(data.systemOfMedicine));
      const now = doctorCategoryFor(str(next.specialty), str(next.systemOfMedicine));
      if (now !== was) next.designCategory = now;
    }
    onChange(next);
  };
  const field = (f: (typeof fields)[number]) => (
    <IntakeField key={f.key} field={f} errKey={f.key} value={data[f.key] as FieldValue | undefined} error={errors[f.key]} onChange={(v) => change(f.key, v)} context={data} />
  );
  // Doctors: the specialty, before the photos (they follow it).
  const specialty =
    kind === "doctor" ? (
      <div className="space-y-3">
        <div>
          <h4 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <Stethoscope className="size-5 text-lagoon" aria-hidden /> Your specialty
          </h4>
          <p className="mt-0.5 text-sm text-body/80">
            {doctorDesignCategory(value).value === GENERAL_DOCTOR_CATEGORY
              ? "Pick the area, then your specialty. The design's photos follow it: a gynaecologist gets women's health photos, an orthopaedic surgeon bones and joints, and so on."
              : "Pick your specialty within the design's category, and any others you also practise."}
          </p>
        </div>
        <SpecialtyChooser
          design={value}
          primary={str(data.specialty)}
          additional={additional}
          onPrimary={choosePrimary}
          onToggleAdditional={toggleAdditional}
          initialArea={str(data.designCategory)}
          disabled={disabled}
        />
        {/* Typing a specialty (not in the lists, or "Other") stays possible; open when it needs attention or holds a typed one. */}
        <details
          open={typedOpen || typedShown}
          onToggle={(e) => setTypedShown(e.currentTarget.open)}
          className="group rounded-xl border border-line bg-surface/60 px-3 py-2 [&_summary::-webkit-details-marker]:hidden"
        >
          <summary className="flex min-h-9 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-lagoon">
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden /> Specialty not listed? Type it here
          </summary>
          <div className="grid gap-4 pb-2 pt-3 sm:grid-cols-2">{DOCTOR_SPECIALTY_FIELDS.filter((f) => f.key !== "systemOfMedicine" && f.key !== "systemOther" && isShown(f, data)).map(field)}</div>
        </details>
        <div className="grid gap-4 sm:grid-cols-2">{DOCTOR_SPECIALTY_FIELDS.filter((f) => (f.key === "systemOfMedicine" || f.key === "systemOther") && isShown(f, data)).map(field)}</div>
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
        title={kind === "doctor" ? "Your website design and specialty" : "Choose your website design"}
        description={
          kind === "doctor"
            ? "Choose the design category and a design, then your specialty: the rest of the form follows them. The design's photos change with your specialty (keep or replace them in the Photos step), and you choose its sections at the end. Your visiting card comes in the same design. Not sure? Choose “Not decided” and we'll help you."
            : "Start with the look: the rest of the form follows it. Each design has its own photos (keep or replace them in the Photos step) and its own sections (choose them at the end). Your visiting card comes in the same design. Not sure? Choose “Not decided” and we'll help you."
        }
      >
        <fieldset disabled={disabled} className="min-w-0 space-y-5">
          <DesignPicker id="intake-websiteDesign" field={website} value={value} onChange={pick} onTypeChange={openCategory} context={data} />
          {value && value !== NOT_SURE && designInfo(kind, value) ? (
            <ChosenDesignPanel
              kind={kind}
              value={value}
              photos={photos}
              onPhotosChange={onPhotosChange}
              upload={upload}
              group={group}
              before={specialty}
              photosView="strip"
              onEditPhotos={onEditPhotos}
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
      {onContinue && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex min-h-12 items-center gap-2 rounded-[10px] bg-ink px-6 font-semibold text-white transition hover:bg-ink/85 active:scale-[.98]"
          >
            {value ? "Continue to your details" : "Continue without choosing"} <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      )}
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
