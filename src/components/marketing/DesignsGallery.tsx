import Link from "next/link";
import { PageIntro } from "@/components/marketing/PageIntro";
import { PickDesigns } from "@/components/marketing/PickDesigns";
import { DESIGNS } from "@/content/marketing";
import { INTAKE_KINDS, type IntakeKind } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { DESIGN_GROUPS } from "@/lib/intake/form";
import { getPublicSiteData } from "@/lib/public/site-data";

/** The /designs page for one audience (tab), opened on the type of `design` when given. */
const isKind = (k: unknown): k is IntakeKind => typeof k === "string" && (INTAKE_KINDS as readonly string[]).includes(k);

export async function DesignsGallery({ audience, design }: { audience?: string; design?: string }) {
  const site = await getPublicSiteData();
  const kind: IntakeKind = isKind(audience) ? audience : "clinic";
  const type = kind === "doctor" ? undefined : DESIGN_GROUPS[kind].find((g) => g.designs.some((d) => d.ready && d.value === design))?.value;

  return (
    <main>
      <PageIntro eyebrow={DESIGNS.eyebrow} title={DESIGNS.title}>
        <p>{DESIGNS.text}</p>
      </PageIntro>

      <nav aria-label={DESIGNS.tabsLabel} className="mx-auto max-w-content px-4 pb-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm text-muted-foreground">{DESIGNS.tabsLabel}</span>
          {INTAKE_KINDS.map((k) => (
            <Link
              key={k}
              href={`/designs?for=${k}`}
              scroll={false}
              aria-current={k === kind ? "page" : undefined}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-semibold ring-1 transition",
                k === kind ? "bg-ink text-paper ring-ink" : "bg-mist text-ink ring-ink/10 hover:bg-sage",
              )}
            >
              {DESIGNS.tabs[k]}
            </Link>
          ))}
        </div>
      </nav>

      <section aria-label={DESIGNS.tabs[kind]} className="mx-auto max-w-content px-4 pb-16 sm:px-6">
        <PickDesigns key={`${kind}:${type ?? ""}`} kind={kind} type={type} waNumber={site.whatsappNumber} />
        <div className="mx-auto mt-14 max-w-3xl rounded-2xl border border-line bg-surface p-6 shadow-soft">
          <h2 className="font-display text-xl font-semibold text-ink">{DESIGNS.faq.q}</h2>
          <p className="mt-2 text-body">{DESIGNS.faq.a}</p>
        </div>
      </section>
    </main>
  );
}
