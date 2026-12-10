"use client";

import { ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, NativeSelect } from "@/components/admin/form/fields";
import { DesignPicker } from "@/components/intake/DesignPickers";
import { ChosenDesignPanel } from "@/components/design/DesignStudio";
import { DesignSectionsPanel } from "@/components/design/DesignSections";
import { useUploadSigner } from "@/components/admin/form/upload-signer";
import { uploadImage } from "@/lib/client/upload-image";
import { Group } from "@/components/admin/doctor-editor/shared";
import { DESIGN_TYPE_FIELD, INTAKE_SECTIONS, hospitalCategoryFor, hospitalTypeFor } from "@/lib/intake/form";
import { siteDesignByValue, siteDesignValue } from "@/templates/site-designs";
import { hospitalPhotoGroup } from "@/templates/shared/specialty-photos";
import { getTheme, isThemeKey } from "@/themes/specialty";
import type { EStepProps } from "../shared";

// The same picker as the website forms and the homepage (Get started → Clinic / Hospital).
const websiteField = (kind: "clinic" | "hospital") => INTAKE_SECTIONS[kind].find((s) => s.key === "design")!.fields.find((x) => x.key === "websiteDesign")!;

/**
 * Website design, the first step: the picker, then the chosen design's card
 * and its stock photos (keep or replace), then which of its sections the
 * website shows. The visiting card follows the design: nothing to choose for the card.
 */
export function DesignStep({ form: f, set, options, readOnly, hints }: EStepProps) {
  const kind = f.kind;
  const sign = useUploadSigner();
  const upload = async (file: File) => {
    const up = await uploadImage(file, "cover", sign);
    return { publicId: up.publicId, url: up.url };
  };
  const website = websiteField(kind);
  const category = options.categories.find((c) => c.id === f.categoryId);
  const theme = getTheme(f.themeKey, kind);
  const layouts = options.templates.filter((t) => t.type === kind && t.status === "ready");

  const formClinicDesign = siteDesignByValue(kind, hints?.websiteDesign);
  const formDesign = formClinicDesign?.name ?? (hints?.websiteDesign && isThemeKey(hints.websiteDesign) ? getTheme(hints.websiteDesign, kind).name : undefined);
  const current = siteDesignValue(kind, f.siteTemplateId, f.themeKey);
  const canUseForm = formDesign && hints?.websiteDesign !== current;
  const chosenDesign = siteDesignByValue(kind, current);
  /** A specialty design is the Classic layout in its colours; a clinic design is its own layout. */
  const pick = (v: string, type?: string) => {
    // Picked under a type before Basics has one: that is the type too.
    if (type && !f.categoryId) {
      const slug = kind === "clinic" ? type : hospitalCategoryFor(type);
      const cat = options.categories.find((c) => c.kind === kind && c.slug === slug);
      if (cat) set({ categoryId: cat.id }, { step: "basics" });
    }
    const own = siteDesignByValue(kind, v);
    if (own) set({ siteTemplateId: own.key });
    else if (isThemeKey(v)) set({ themeKey: v, ...(chosenDesign ? { siteTemplateId: "classic" } : {}) });
  };

  return (
    <fieldset disabled={readOnly} className="min-w-0 space-y-5">
      {hints && (formDesign || hints.designDecision) && (
        <div className="flex flex-col gap-2 rounded-lg bg-sage/60 px-3 py-2 text-sm text-ink sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <ClipboardList className="size-4 shrink-0" aria-hidden />
            <span>
              Website form {hints.ref}: website <strong>{formDesign ?? "not decided"}</strong>
              {hints.designDecision === "discuss" ? " · Not final: talk to them first." : hints.designDecision === "final" ? " · Final choice." : ""}
            </span>
          </p>
          {canUseForm && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="shrink-0"
              onClick={() => pick(hints.websiteDesign!)}
            >
              Use their choice
            </Button>
          )}
        </div>
      )}

      <Group
        title="Website design"
        description={`Choose the design first: its photos and sections shape the rest. The designs ${kind === "hospital" ? "hospitals" : "clinics"} see on the website, by type; View opens the full sample site. Every design has the same SEO.`}
      >
        <DesignPicker
          id="themeKey"
          field={website}
          value={current}
          // The picker opens on the type: the clinic's or hospital's category.
          context={{ [DESIGN_TYPE_FIELD[kind]]: kind === "clinic" ? (category?.slug ?? "") : hospitalTypeFor(category?.slug ?? "") }}
          onChange={(v, type) => v && pick(v, type)}
          undecided={false}
        />
        <p className="text-sm text-muted-foreground">
          Chosen: <strong className="text-ink">{chosenDesign?.name ?? theme.name}</strong>
          {!chosenDesign && category && category.defaultThemeKey === f.themeKey && " (the design for this type)"}
        </p>
        {layouts.length > 1 ? (
          <Field label="Layout" htmlFor="siteTemplateId">
            <NativeSelect id="siteTemplateId" value={f.siteTemplateId} onChange={(e) => set({ siteTemplateId: e.target.value })}>
              {options.templates
                .filter((t) => t.type === kind)
                .map((t) => (
                  <option key={t.key} value={t.key} disabled={t.status !== "ready"}>
                    {t.name}
                    {t.status !== "ready" ? " (coming soon)" : ""}
                  </option>
                ))}
            </NativeSelect>
          </Field>
        ) : (
          <p className="text-xs text-muted-foreground">Layout: {layouts[0]?.name ?? "Classic"}. More layouts are coming.</p>
        )}
      </Group>

      <ChosenDesignPanel
        kind={kind}
        value={current}
        photos={f.designPhotos}
        onPhotosChange={(designPhotos) => set({ designPhotos })}
        upload={upload}
        // Maternity, children's, orthopaedic… hospitals: the slideshow follows the type, as on the website.
        group={kind === "hospital" ? hospitalPhotoGroup(category?.slug) : undefined}
        disabled={readOnly}
      />

      {/* Which of the design's sections the website shows (kept per design, like the photos). */}
      {chosenDesign && <DesignSectionsPanel kind={kind} design={current} hidden={f.hiddenSections} onChange={(hiddenSections) => set({ hiddenSections })} disabled={readOnly} />}

      {!chosenDesign && (
        <p className="rounded-lg bg-mist px-3 py-2 text-sm text-body">
          The digital visiting card comes in the website design (<strong className="text-ink">{theme.name}</strong>): same colours, with Call, WhatsApp, Directions and Website
          buttons.
        </p>
      )}
    </fieldset>
  );
}
