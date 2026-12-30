import { SiteFrame } from "@/components/public/SiteFrame";
import type { SiteViewProps } from "@/components/public/SiteView";
import { resolveClinicTemplate } from "@/templates/clinic-registry";

/** A clinic's website in its design. */
export function ClinicView({ site, ready, jsonLd }: SiteViewProps) {
  return <SiteFrame site={site} Template={resolveClinicTemplate(site.siteTemplateId, ready)} jsonLd={jsonLd} />;
}
