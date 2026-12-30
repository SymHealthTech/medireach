import { SiteFrame } from "@/components/public/SiteFrame";
import type { SiteViewProps } from "@/components/public/SiteView";
import { resolveHospitalTemplate } from "@/templates/hospital-registry";

/** A hospital's website in its design. */
export function HospitalView({ site, ready, jsonLd }: SiteViewProps) {
  return <SiteFrame site={site} Template={resolveHospitalTemplate(site.siteTemplateId, ready)} jsonLd={jsonLd} />;
}
