"use client";

import { ClipboardList } from "lucide-react";
import { DesignPicker } from "@/components/intake/DesignPickers";
import { ChosenDesignPanel, DesignPhotoTile, setDesignPhoto } from "@/components/design/DesignStudio";
import { useUploadSigner } from "@/components/admin/form/upload-signer";
import { SwitchField } from "@/components/admin/form/fields";
import { uploadImage } from "@/lib/client/upload-image";
import { pickHealthTips } from "@/lib/health-tips";
import { DESIGN_OPTIONS, INTAKE_SECTIONS } from "@/lib/intake/form";
import { HIDDEN_FIELD_LABEL, TIPS_DESIGN, designHiddenFields, photoGroupFromSlugs, tipSlot } from "@/templates/design-photos";
import { Group, type StepProps } from "../shared";

// The same picker as the website form and the homepage (Get started → Doctor).
const DESIGN_FIELDS = INTAKE_SECTIONS.doctor.find((s) => s.key === "design")!.fields;
const WEBSITE_FIELD = DESIGN_FIELDS.find((x) => x.key === "websiteDesign")!;

/**
 * Website design, the first step: the picker, then the chosen design's card,
 * its stock photos (keep or replace) and its options. The visiting card always
 * comes in the same design, so there is nothing to choose for it.
 */
export function TemplatesStep({ form: f, set, readOnly, hints, options }: StepProps) {
  const sign = useUploadSigner();
  const formDesign = hints?.websiteDesign ? DESIGN_OPTIONS.doctor.find((d) => d.value === hints.websiteDesign)?.label : undefined;
  const slugOf = (id: string) => options.specialties.find((s) => s.id === id)?.slug;
  const specialtySlugs = [slugOf(f.primarySpecialtyId), ...f.secondarySpecialtyIds.map(slugOf)].filter((x): x is string => Boolean(x));
  const group = photoGroupFromSlugs(specialtySlugs, f.systemOfMedicine);
  const hidden = designHiddenFields("doctor", f.portfolioTemplateId);
  const upload = async (file: File) => {
    const up = await uploadImage(file, "cover", sign);
    return { publicId: up.publicId, url: up.url };
  };
  // The two tips the website shows (same pick as the public page), when the draft exists.
  const tips = f.id && f.showHealthTips ? pickHealthTips(f.id, specialtySlugs, f.healthTipSlugs) : [];

  return (
    <fieldset disabled={readOnly} className="min-w-0 space-y-5">
      {hints && (formDesign || hints.designDecision) && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-sage/60 px-3 py-2 text-sm text-ink">
          <ClipboardList className="size-4 shrink-0" aria-hidden />
          <span>
            Website form {hints.ref}: website <strong>{formDesign ?? "not decided"}</strong>
            {hints.designDecision === "discuss" ? " · Not final: talk to the doctor first." : hints.designDecision === "final" ? " · Final choice." : ""}
            {hints.healthTips ? ` · Health tips: ${hints.healthTips === "no" ? "no" : "yes"}` : ""}
          </span>
        </p>
      )}
      <Group title="Website design" description="Choose the design first: its photos and sections shape the rest. View opens the full sample site; every design has the same SEO.">
        <DesignPicker id="portfolioTemplateId" field={WEBSITE_FIELD} value={f.portfolioTemplateId} onChange={(v) => v && set({ portfolioTemplateId: v })} undecided={false} />
      </Group>

      <ChosenDesignPanel
        kind="doctor"
        value={f.portfolioTemplateId}
        photos={f.designPhotos}
        onPhotosChange={(designPhotos) => set({ designPhotos })}
        upload={upload}
        group={group}
        disabled={readOnly}
      >
        {hidden.length > 0 && (
          <p className="rounded-lg bg-mist px-3 py-2 text-sm text-body">
            This design doesn&apos;t show: <strong className="text-ink">{hidden.map((k) => HIDDEN_FIELD_LABEL[k] ?? k).join(", ")}</strong>. Those details are kept and come back with another design.
          </p>
        )}
        <SwitchField
          label="Health tips section"
          description="Two short, general health articles chosen for the specialty (not written by or credited to the doctor)."
          checked={f.showHealthTips}
          onCheckedChange={(showHealthTips) => set({ showHealthTips })}
        />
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
    </fieldset>
  );
}
