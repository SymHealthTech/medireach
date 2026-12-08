import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { KindTabs, type ProductKind } from "@/components/admin/KindTabs";
import { rolesFor } from "@/components/admin/nav";
import { ThemeMiniPreview } from "@/components/public/ThemeMiniPreview";
import { designPreviewTheme } from "@/templates/site-designs";
import { requireAdminPage } from "@/lib/auth/admin";
import { bySlot, type SiteTemplateType } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db";
import { DESIGN_GROUPS, DESIGN_OPTIONS, DOCTOR_DESIGN_GROUPS } from "@/lib/intake/form";
import { ensureMasterLists } from "@/lib/masters/server";
import { DoctorProfile } from "@/models/DoctorProfile";
import { Establishment } from "@/models/Establishment";
import { TemplateSlot } from "@/models/TemplateSlot";
import { getTheme, SPECIALTY_THEMES } from "@/themes/specialty";
import { TemplateSlotCard, type SlotView } from "./TemplateSlotCard";

export const metadata: Metadata = { title: "Designs & themes" };

const ROW_TITLE: Record<SiteTemplateType, string> = {
  portfolio: "Doctor portfolio layouts",
  clinic: "Clinic site layouts",
  hospital: "Hospital site layouts",
};

type Counts = { _id: string; n: number }[];
const countOf = (rows: Counts, key: string) => rows.find((r) => r._id === key)?.n ?? 0;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const isKind = (k: unknown): k is ProductKind => k === "doctor" || k === "clinic" || k === "hospital";

/** The page layouts (design slots) of each product. */
const SITE_TYPE: Record<ProductKind, SiteTemplateType> = { doctor: "portfolio", clinic: "clinic", hospital: "hospital" };
const NOUN: Record<ProductKind, string> = { doctor: "doctors", clinic: "clinics", hospital: "hospitals" };

/**
 * Designs & themes (MEDIREACH_BUILD_PROMPT.md Phase 4.5), split like the
 * public /designs page: Doctors / Clinics / Hospitals (?for=…). Each tab has
 * that product's page layouts (5 slots), the designs applicants see in the
 * website form (clinics and hospitals: per type), a note on visiting cards
 * (they follow the website design) and its specialty designs. Only "ready"
 * slots can be chosen; the rest fall back to Classic. Themes are
 * configuration (src/themes/specialty.ts), edited in code.
 */
export default async function DesignsAdminPage({ searchParams }: { searchParams: Promise<{ for?: string }> }) {
  await requireAdminPage(rolesFor("/admin/templates"));
  await connectToDatabase();
  await ensureMasterLists();
  const sp = await searchParams;
  const kind: ProductKind = isKind(sp.for) ? sp.for : "doctor";
  const noun = NOUN[kind];
  const group = (field: string, match: Record<string, unknown> = {}) => [{ $match: match }, { $group: { _id: `$${field}`, n: { $sum: 1 } } }];
  const [slots, portfolioUse, siteUse, themeUse] = await Promise.all([
    TemplateSlot.find({ type: SITE_TYPE[kind] }).lean().then((l) => l.sort(bySlot)),
    kind === "doctor" ? DoctorProfile.aggregate<Counts[number]>(group("portfolioTemplateId")) : Promise.resolve([]),
    kind === "doctor" ? Promise.resolve([]) : Establishment.aggregate<Counts[number]>(group("siteTemplateId", { kind })),
    kind === "doctor" ? Promise.resolve([]) : Establishment.aggregate<Counts[number]>(group("themeKey", { kind })),
  ]);
  const one = kind === "doctor" ? "doctor" : kind;

  const usage = (key: string): string => plural(countOf(kind === "doctor" ? portfolioUse : siteUse, key), one, noun);
  const previewHref = (type: SiteTemplateType, key: string) => (type === "portfolio" ? `/admin/templates/preview/${key}` : `/admin/templates/preview/site/${type}/${key}`);

  const view = (type: SiteTemplateType): SlotView[] =>
    slots
      .filter((s) => s.type === type)
      .map((s) => ({
        type,
        key: s.key,
        name: s.name,
        status: s.status,
        isDefault: s.isDefault,
        ...(s.previewImage?.url ? { preview: { publicId: s.previewImage.publicId, url: s.previewImage.url } } : {}),
        usage: usage(s.key),
        previewHref: previewHref(type, s.key),
      }));

  const slotRow = (type: SiteTemplateType, text: string) => (
    <section className="space-y-3">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink">{ROW_TITLE[type]}</h2>
        <p className="max-w-2xl text-sm text-muted-foreground">{text}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {view(type).map((s) => (
          <TemplateSlotCard key={`${s.type}-${s.key}`} slot={s} />
        ))}
      </div>
    </section>
  );
  const themes = kind === "doctor" ? [] : SPECIALTY_THEMES.filter((t) => t.kind === kind);

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <KindTabs label="Designs for" active={kind} hrefFor={(k) => `/admin/templates?for=${k}`} />
        <p className="max-w-2xl text-muted-foreground">
          The designs offered to {noun}, the same as on the website&apos;s Designs page and in the {one} website form. Only <strong>ready</strong> designs can be
          chosen; the rest show as “Coming soon” and fall back to Classic. Every design renders the same SEO. Publicly these are called designs, never templates.
        </p>
      </div>

      {slotRow(SITE_TYPE[kind], kind === "doctor" ? "Five portfolio page layouts." : `Five page layouts for ${noun}. Each is coloured by the specialty design chosen for the site.`)}

      {kind === "doctor" ? (
        <section className="space-y-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">In the doctor website form, by specialty</h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Doctors pick their specialty first, then one of its designs (Get started, this dashboard and the doctor&apos;s own login). The first five designs are for general
              physicians and consultants; the other specialties are coming soon. To add a design for a specialty, build it and list the specialty in its
              <code className="mx-1 rounded bg-muted px-1 py-0.5 text-xs">categories</code>
              (<code className="rounded bg-muted px-1 py-0.5 text-xs">src/lib/sample-designs.ts</code>).
            </p>
          </div>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {DOCTOR_DESIGN_GROUPS.map((g) => (
              <li key={g.value} className={`space-y-2 rounded-xl border border-line bg-card p-3 shadow-soft ${g.designs.length > 3 ? "md:col-span-2 xl:col-span-3" : ""}`}>
                <p className="font-semibold text-ink">{g.label}</p>
                <ul className={`grid gap-2 ${g.designs.length > 3 ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-3"}`}>
                  {g.designs.map((d) => (
                    <li key={d.value} className="min-w-0 space-y-0.5">
                      <p className="truncate text-xs font-medium text-ink">{d.label}</p>
                      {d.ready ? (
                        <a href={d.sampleHref} target="_blank" rel="noopener" className="inline-flex max-w-full items-center gap-1 truncate text-xs text-muted-foreground hover:text-ink hover:underline">
                          <ExternalLink className="size-3 shrink-0" /> {d.sub}
                        </a>
                      ) : (
                        <p className="text-xs text-muted-foreground">Coming soon</p>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="space-y-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">In the {kind} website form, by type</h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Applicants pick the type of {kind} first, then one of its designs. To add a design, build the theme and add its key to the type in
              <code className="mx-1 rounded bg-muted px-1 py-0.5 text-xs">src/lib/intake/form.ts</code>.
            </p>
          </div>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {DESIGN_GROUPS[kind].map((g) => (
              <li key={g.value} className="space-y-2 rounded-xl border border-line bg-card p-3 shadow-soft">
                <p className="font-semibold text-ink">{g.label}</p>
                <ul className="grid grid-cols-3 gap-2">
                  {g.designs.map((d) => (
                    <li key={d.value} className="min-w-0 space-y-1">
                      <div className={d.ready ? "" : "opacity-40 grayscale"}>
                        <ThemeMiniPreview theme={d.ready ? designPreviewTheme(d.value, kind) : getTheme(g.themeKey, kind)} />
                      </div>
                      <p className="truncate text-xs font-medium text-ink">{d.label}</p>
                      {d.ready ? (
                        <a href={d.sampleHref} target="_blank" rel="noopener" className="block truncate text-xs text-muted-foreground hover:text-ink hover:underline">
                          {d.sub}
                        </a>
                      ) : (
                        <p className="text-xs text-muted-foreground">Coming soon</p>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-2 rounded-xl border border-line bg-card p-4 shadow-soft">
        <h2 className="font-display text-xl font-semibold text-ink">Visiting cards</h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          {kind === "doctor"
            ? "Each doctor design comes with its own visiting card in the same colours and style; there is no separate card choice. A design that isn't ready shows the Classic card."
            : `Every ${kind} card takes the colours of the site's specialty design; there is no separate card choice.`}{" "}
          Phone cards carry Call, WhatsApp, Directions{kind === "doctor" ? ", Save" : ""} and Website buttons, which also work in the PDF.
        </p>
        {kind === "doctor" && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm">
            {DESIGN_OPTIONS.doctor.map((d) => (
              <li key={d.value}>
                <a href={`/admin/templates/preview/${d.value}?type=card`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-ink hover:underline">
                  <ExternalLink className="size-3.5" /> {d.label} card
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      {themes.length > 0 && (
        <section className="space-y-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">Specialty designs for {noun}</h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Colours, icon, section order and suggested services. Read-only here: they live in
              <code className="mx-1 rounded bg-muted px-1 py-0.5 text-xs">src/themes/specialty.ts</code>.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            {themes.map((t) => (
              <li key={t.key} className="flex flex-col gap-2 rounded-xl border border-line bg-card p-3 shadow-soft">
                <ThemeMiniPreview theme={t} />
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-ink">{t.name}</p>
                  <span className="flex gap-1" aria-hidden>
                    {[t.palette.primary, t.palette.accent, t.palette.soft].map((c) => (
                      <span key={c} className="size-3 rounded-full border border-black/10" style={{ background: c }} />
                    ))}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{plural(countOf(themeUse, t.key), one, noun)}</p>
                <a href={`/designs/${t.key}`} target="_blank" rel="noopener" className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-ink hover:underline">
                  <ExternalLink className="size-3.5" /> View sample
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
