import type { ComponentType } from "react";
import { MapPin } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  establishmentIntro,
  establishmentJsonLd,
  establishmentQuickFacts,
  establishmentSubheading,
  seoInputOf,
} from "@/lib/seo/establishment";
import { LinkedNames } from "@/components/seo/LinkedNames";
import { siteJsonLd } from "@/lib/seo/profile";
import type { PublicEstablishment, SiteTemplateProps } from "@/templates/types";

/**
 * The shared SEO wrapper around a clinic/hospital site template: JSON-LD, H1,
 * intro sentence and quick facts are rendered here, identically
 * for every design. Pages use ClinicView, HospitalView or (previews of either)
 * SiteView, so a page only ships the browser code of its own kind of design.
 */
export function SiteFrame({ site: s, Template, jsonLd = true }: { site: PublicEstablishment; Template: ComponentType<SiteTemplateProps>; jsonLd?: boolean }) {
  const heading = (
    <div>
      <h1 className="font-display text-[34px] font-semibold leading-[1.1] tracking-tight text-[var(--theme-primary)] sm:text-[44px] lg:text-[52px]">{s.name}</h1>
      <p className="mt-2 flex items-center gap-1.5 text-base font-semibold text-body/80 sm:text-lg">
        <MapPin aria-hidden className="size-4 shrink-0" strokeWidth={1.75} />
        {establishmentSubheading(s)}
      </p>
    </div>
  );

  const facts = establishmentQuickFacts(s);
  const quickFacts = (
    <dl className="grid gap-4 md:grid-cols-2">
      {facts.map((f) => (
        <div key={f.question} className="rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-ink/5">
          <dt className="font-semibold text-ink">{f.question}</dt>
          <dd className="mt-1.5 text-body/85">{f.answer}</dd>
        </div>
      ))}
    </dl>
  );

  return (
    <>
      {jsonLd && <JsonLd data={establishmentJsonLd(s)} />}
      {/* No own subdomain yet: the site is a MediReach page, so it carries MediReach's site name. */}
      {jsonLd && s.websiteUrl === s.url && <JsonLd data={siteJsonLd()} />}
      <Template
        site={s}
        seo={{
          heading,
          intro: (
            <p>
              <LinkedNames text={establishmentIntro(seoInputOf(s))} links={s.doctors.filter((d) => !d.external)} />
            </p>
          ),
          quickFacts,
        }}
      />
    </>
  );
}
