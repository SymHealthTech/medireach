import type { ComponentType } from "react";
import { cardTemplates } from "@/templates/card-registry";
import { clinicTemplates, resolveClinicTemplate } from "@/templates/clinic-registry";
import { hospitalTemplates, resolveHospitalTemplate } from "@/templates/hospital-registry";
import { portfolioTemplates } from "@/templates/portfolio-registry";
import type { ReadyTemplates } from "@/templates/resolve";
import type { SiteTemplateProps } from "@/templates/types";

export { cardDocks, resolveCardDock, resolveCardTemplate } from "@/templates/card-registry";
export { resolvePortfolioTemplate } from "@/templates/portfolio-registry";

/**
 * Template registry: one component per design slot. To ship a new design,
 * replace the slot's component (e.g. templates/portfolio/t2/index.tsx) and set
 * the slot to "Ready" in Dashboard → Design templates. Until then any slot
 * that isn't ready renders Classic, so data never needs to change.
 *
 * Each doctor design comes with its own visiting card (`card[key]`, same
 * colours and style): there is no separate card choice. The card follows the
 * website design, so a design that isn't ready shows the Classic card too.
 *
 * Clinics and doctors have extra slots (t6…) for specialty designs
 * (DOCTOR_TEMPLATE_KEYS for doctors); hospitals have the 5 base slots.
 *
 * This file joins every type, for the previews and tests that need them all.
 * Public pages must import only their own type (portfolio-, clinic-,
 * hospital- or card-registry.ts): Next.js ships the browser code of every
 * design a page can reach, and what a share image (opengraph-image.tsx) can
 * reach is loaded on every page of the site (test/bundle-guards.test.ts).
 */
export const registry = { portfolio: portfolioTemplates, clinic: clinicTemplates, hospital: hospitalTemplates, card: cardTemplates };

/** Clinic / hospital site slot → component (Classic unless the slot is ready). */
export function resolveSiteTemplate(kind: "clinic" | "hospital", key: string, ready?: ReadyTemplates): ComponentType<SiteTemplateProps> {
  return kind === "clinic" ? resolveClinicTemplate(key, ready) : resolveHospitalTemplate(key, ready);
}
