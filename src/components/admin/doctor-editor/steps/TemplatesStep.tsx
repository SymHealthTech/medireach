"use client";

import { ClipboardList, Pencil } from "lucide-react";
import { DesignPicker } from "@/components/intake/DesignPickers";
import { ChosenDesignPanel, DesignPhotoTile, setDesignPhoto } from "@/components/design/DesignStudio";
import { DesignSectionsPanel } from "@/components/design/DesignSections";
import { useUploadSigner } from "@/components/admin/form/upload-signer";
import { useMasterOptions } from "@/components/admin/form/MasterSelect";
import { uploadImage } from "@/lib/client/upload-image";
import { slugify } from "@/lib/slug";
import { pickHealthTips } from "@/lib/health-tips";
import { DESIGN_OPTIONS, INTAKE_SECTIONS } from "@/lib/intake/form";
import { GENERAL_DOCTOR_CATEGORY, doctorCategory, type DoctorCategory } from "@/templates/doctor-categories";
import { doctorDesignPhotoGroup } from "@/lib/sample-designs";
import { SpecialtyChooser } from "@/components/design/SpecialtyChooser";
import { HIDDEN_FIELD_LABEL, TIPS_DESIGN, designHiddenFields, photoGroupFromSlugs, tipSlot } from "@/templates/design-photos";
import type { DoctorForm } from "@/lib/doctors/form";
import type { EditorOptions } from "@/lib/doctors/options";
import { Group, type StepProps } from "../shared";

// The same picker as the website form and the homepage (Get started → Doctor).
const DESIGN_FIELDS = INTAKE_SECTIONS.doctor.find((s) => s.key === "design")!.fields;
const WEBSITE_FIELD = DESIGN_FIELDS.find((x) => x.key === "websiteDesign")!;

/**
 * Website design, the first step: the picker, then the chosen design's card,
 * its stock photos (keep or replace) and its options. The visiting card always
 * comes in the same design, so there is nothing to choose for it.
 */
/**
 * The doctor's specialty photo set, as the website picks it (primary
 * specialty, then the others, then the system of medicine). Includes
 * specialties added a moment ago with "Other", so the photos follow straight away.
 */
export function useDoctorPhotoGroup(f: Pick<DoctorForm, "primarySpecialtyId" | "secondarySpecialtyIds" | "systemOfMedicine">, options: EditorOptions) {
  const specialties = useMasterOptions("specialty", options.specialties);
  const slugOf = (id: string) => {
    const s = specialties.find((x) => x.id === id);
    return s ? (options.specialties.find((x) => x.id === id)?.slug ?? slugify(s.name)) : undefined;
  };
  const specialtySlugs = [slugOf(f.primarySpecialtyId), ...f.secondarySpecialtyIds.map(slugOf)].filter((x): x is string => Boolean(x));
  return {
    group: photoGroupFromSlugs(specialtySlugs, f.systemOfMedicine),
    specialtySlugs,
    primaryName: specialties.find((s) => s.id === f.primarySpecialtyId)?.name,
  };
}

export function TemplatesStep({ form: f, set, readOnly, hints, options, audience, goToStep }: StepProps) {
  const sign = useUploadSigner();
  const formDesign = hints?.websiteDesign ? DESIGN_OPTIONS.doctor.find((d) => d.value === hints.websiteDesign)?.label : undefined;
  const { group: specialtyGroup, specialtySlugs, primaryName } = useDoctorPhotoGroup(f, options);
  // General designs follow the specialty; a design made for a category keeps that category's photos.
  const group = doctorDesignPhotoGroup(f.portfolioTemplateId, specialtyGroup);
  const specialties = useMasterOptions("specialty", options.specialties);
  const idOf = (name: string) => specialties.find((s) => s.name.trim().toLowerCase() === name.trim().toLowerCase())?.id;
  const nameOf = (id: string) => specialties.find((s) => s.id === id)?.name;
  // Specialty changes made here are saved with "Specialty and services" (and the system of medicine with registration).
  const choosePrimary = (name: string, c: DoctorCategory) => {
    const id = idOf(name);
    if (!id) return;
    set((prev) => ({ primarySpecialtyId: id, secondarySpecialtyIds: prev.secondarySpecialtyIds.filter((x) => x !== id) }), { step: "practice" });
    if (c.system && c.system !== "allopathy" && f.systemOfMedicine === "allopathy") set({ systemOfMedicine: c.system }, { step: "registration" });
  };
  const toggleAdditional = (name: string) => {
    const id = idOf(name);
    if (!id) return;
    set(
      (prev) =>
        prev.secondarySpecialtyIds.includes(id)
          ? { secondarySpecialtyIds: prev.secondarySpecialtyIds.filter((x) => x !== id) }
          : prev.primarySpecialtyId === id
            ? {}
            : { secondarySpecialtyIds: [...prev.secondarySpecialtyIds, id].slice(0, 5) },
      { step: "practice" },
    );
  };
  // A specialty category from the website form (e.g. waiting for a gynaecologist design).
  const formCategory = hints?.designCategory === GENERAL_DOCTOR_CATEGORY ? undefined : doctorCategory(hints?.designCategory);
  const hidden = designHiddenFields("doctor", f.portfolioTemplateId);
  const upload = async (file: File) => {
    const up = await uploadImage(file, "cover", sign);
    return { publicId: up.publicId, url: up.url };
  };
  // The two tips the website shows (same pick as the public page), when the draft exists.
  const tips = f.id && f.showHealthTips ? pickHealthTips(f.id, specialtySlugs, f.healthTipSlugs) : [];

  return (
    <fieldset disabled={readOnly} className="min-w-0 space-y-5">
      {hints && (formDesign || hints.designDecision || formCategory) && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-sage/60 px-3 py-2 text-sm text-ink">
          <ClipboardList className="size-4 shrink-0" aria-hidden />
          <span>
            Website form {hints.ref}: website <strong>{formDesign ?? "not decided"}</strong>
            {formCategory ? ` · Looked at ${formCategory.label} designs` : ""}
            {hints.designDecision === "discuss" ? " · Not final: talk to the doctor first." : hints.designDecision === "final" ? " · Final choice." : ""}
            {hints.healthTips ? ` · Health tips: ${hints.healthTips === "no" ? "no" : "yes"}` : ""}
          </span>
        </p>
      )}
      <Group
        title="Website design"
        description="Choose the specialty, then a design made for it. Below: keep or replace its photos, and choose which of its sections the website shows. View opens the full sample site; every design has the same SEO."
      >
        <DesignPicker
          id="portfolioTemplateId"
          field={WEBSITE_FIELD}
          value={f.portfolioTemplateId}
          onChange={(v) => v && set({ portfolioTemplateId: v })}
          // Opens on the doctor's category: the main specialty, else the system of medicine (else the category from the website form).
          context={{ specialty: specialtySlugs[0] ?? primaryName ?? "", systemOfMedicine: f.systemOfMedicine, designCategory: primaryName ? "" : (hints?.designCategory ?? "") }}
          undecided={false}
        />
      </Group>

      <ChosenDesignPanel
        kind="doctor"
        value={f.portfolioTemplateId}
        photos={f.designPhotos}
        onPhotosChange={(designPhotos) => set({ designPhotos })}
        upload={upload}
        group={group}
        before={
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-lg font-semibold text-ink">{audience === "owner" ? "Your specialty" : "Specialty"}</h4>
              {goToStep && !readOnly && (
                <button
                  type="button"
                  onClick={() => goToStep("practice", "primarySpecialtyId")}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-lagoon hover:bg-lagoon/5"
                >
                  <Pencil className="size-3.5" aria-hidden /> More specialty options
                </button>
              )}
            </div>
            <SpecialtyChooser
              design={f.portfolioTemplateId}
              primary={primaryName ?? ""}
              additional={f.secondarySpecialtyIds.map(nameOf).filter((x): x is string => Boolean(x))}
              onPrimary={choosePrimary}
              onToggleAdditional={toggleAdditional}
              initialArea={hints?.designCategory}
              available={(name) => Boolean(idOf(name))}
              disabled={readOnly}
            />
          </div>
        }
        unmatchedHint={
          primaryName
            ? "This specialty doesn't have its own photos yet: replace any of them with your own."
            : "Choose the specialty to see photos that suit it."
        }
        disabled={readOnly}
      >
        {hidden.length > 0 && (
          <p className="rounded-lg bg-mist px-3 py-2 text-sm text-body">
            This design doesn&apos;t show: <strong className="text-ink">{hidden.map((k) => HIDDEN_FIELD_LABEL[k] ?? k).join(", ")}</strong>. Those details are kept and come back with another design.
          </p>
        )}
        {tips.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-body/70">Health tips photos</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {tips.map((t) => {
                const slot = tipSlot(t.slug);
                return (
                  <DesignPhotoTile
                    key={t.slug}
                    slot={{ key: slot, label: t.title, src: t.cover.url, alt: t.cover.alt, aspect: 16 / 10 }}
                    own={f.designPhotos.find((p) => p.design === TIPS_DESIGN && p.slot === slot)}
                    disabled={readOnly}
                    onReplace={async (file) => {
                      const up = await upload(file);
                      set((prev) => ({ designPhotos: setDesignPhoto(prev.designPhotos, TIPS_DESIGN, slot, up) }));
                    }}
                    onReset={() => set((prev) => ({ designPhotos: setDesignPhoto(prev.designPhotos, TIPS_DESIGN, slot) }))}
                  />
                );
              })}
            </div>
            <p className="text-xs text-body/70">These stay the same in every design.</p>
          </div>
        )}
      </ChosenDesignPanel>

      {/* Which of the design's sections the website shows (kept per design, like the photos). */}
      <DesignSectionsPanel
        kind="doctor"
        design={f.portfolioTemplateId}
        hidden={f.hiddenSections}
        onChange={(hiddenSections) => set({ hiddenSections })}
        tips={{ shown: f.showHealthTips, onChange: (showHealthTips) => set({ showHealthTips }) }}
        disabled={readOnly}
      />
    </fieldset>
  );
}
