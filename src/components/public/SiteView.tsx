import { SiteFrame } from "@/components/public/SiteFrame";
import { resolveSiteTemplate } from "@/templates/registry";
import type { ReadyTemplates } from "@/templates/resolve";
import type { PublicEstablishment } from "@/templates/types";

/** Props of SiteView, ClinicView and HospitalView. */
export interface SiteViewProps {
  site: PublicEstablishment;
  /** Ready design slots; omit to render the site's chosen slot regardless (previews). */
  ready?: ReadyTemplates;
  jsonLd?: boolean;
}

/** A clinic or hospital site in its design (dashboard and preview-link pages; public pages use ClinicView / HospitalView). */
export function SiteView({ site, ready, jsonLd }: SiteViewProps) {
  return <SiteFrame site={site} Template={resolveSiteTemplate(site.kind, site.siteTemplateId, ready)} jsonLd={jsonLd} />;
}
