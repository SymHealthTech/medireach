import type { ComponentType } from "react";
import CardClassic, * as classicCard from "@/templates/card/classic";
import CardT2, * as t2Card from "@/templates/card/t2";
import CardT3, * as t3Card from "@/templates/card/t3";
import CardT4, * as t4Card from "@/templates/card/t4";
import CardT5, * as t5Card from "@/templates/card/t5";
import CardT6, * as t6Card from "@/templates/card/t6";
import CardT7, * as t7Card from "@/templates/card/t7";
import CardT8, * as t8Card from "@/templates/card/t8";
import CardT9, * as t9Card from "@/templates/card/t9";
import CardT10, * as t10Card from "@/templates/card/t10";
import CardT11, * as t11Card from "@/templates/card/t11";
import CardT12, * as t12Card from "@/templates/card/t12";
import CardT13, * as t13Card from "@/templates/card/t13";
import CardT14, * as t14Card from "@/templates/card/t14";
import CardT15, * as t15Card from "@/templates/card/t15";
import CardT16, * as t16Card from "@/templates/card/t16";
import CardT17, * as t17Card from "@/templates/card/t17";
import type { CardDocks } from "@/templates/card/actions";
import ClassicPortfolio from "@/templates/portfolio/classic";
import PortfolioT2 from "@/templates/portfolio/t2";
import PortfolioT3 from "@/templates/portfolio/t3";
import PortfolioT4 from "@/templates/portfolio/t4";
import PortfolioT5 from "@/templates/portfolio/t5";
import PortfolioT6 from "@/templates/portfolio/t6";
import PortfolioT7 from "@/templates/portfolio/t7";
import PortfolioT8 from "@/templates/portfolio/t8";
import PortfolioT9 from "@/templates/portfolio/t9";
import PortfolioT10 from "@/templates/portfolio/t10";
import PortfolioT11 from "@/templates/portfolio/t11";
import PortfolioT12 from "@/templates/portfolio/t12";
import PortfolioT13 from "@/templates/portfolio/t13";
import PortfolioT14 from "@/templates/portfolio/t14";
import PortfolioT15 from "@/templates/portfolio/t15";
import PortfolioT16 from "@/templates/portfolio/t16";
import PortfolioT17 from "@/templates/portfolio/t17";
import ClinicClassic from "@/templates/clinic/classic";
import ClinicT2 from "@/templates/clinic/t2";
import ClinicT3 from "@/templates/clinic/t3";
import ClinicT4 from "@/templates/clinic/t4";
import ClinicT5 from "@/templates/clinic/t5";
import ClinicT6 from "@/templates/clinic/t6";
import ClinicT7 from "@/templates/clinic/t7";
import ClinicT8 from "@/templates/clinic/t8";
import ClinicT9 from "@/templates/clinic/t9";
import ClinicT10 from "@/templates/clinic/t10";
import ClinicT11 from "@/templates/clinic/t11";
import ClinicT12 from "@/templates/clinic/t12";
import ClinicT13 from "@/templates/clinic/t13";
import ClinicT14 from "@/templates/clinic/t14";
import ClinicT15 from "@/templates/clinic/t15";
import ClinicT16 from "@/templates/clinic/t16";
import HospitalClassic from "@/templates/hospital/classic";
import HospitalT2 from "@/templates/hospital/t2";
import HospitalT3 from "@/templates/hospital/t3";
import HospitalT4 from "@/templates/hospital/t4";
import HospitalT5 from "@/templates/hospital/t5";
import type { CardTemplateProps, PortfolioTemplateProps, SiteTemplateProps } from "@/templates/types";
import { DEFAULT_TEMPLATE_KEY, type BaseTemplateKey, type ClinicTemplateKey, type DoctorTemplateKey, type TemplateKey } from "@/lib/constants";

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
 */
export const registry: {
  portfolio: Record<DoctorTemplateKey, ComponentType<PortfolioTemplateProps>>;
  card: Record<DoctorTemplateKey, ComponentType<CardTemplateProps>>;
  clinic: Record<ClinicTemplateKey, ComponentType<SiteTemplateProps>>;
  hospital: Record<BaseTemplateKey, ComponentType<SiteTemplateProps>>;
} = {
  portfolio: { classic: ClassicPortfolio, t2: PortfolioT2, t3: PortfolioT3, t4: PortfolioT4, t5: PortfolioT5, t6: PortfolioT6, t7: PortfolioT7, t8: PortfolioT8, t9: PortfolioT9, t10: PortfolioT10, t11: PortfolioT11, t12: PortfolioT12, t13: PortfolioT13, t14: PortfolioT14, t15: PortfolioT15, t16: PortfolioT16, t17: PortfolioT17 },
  clinic: { classic: ClinicClassic, t2: ClinicT2, t3: ClinicT3, t4: ClinicT4, t5: ClinicT5, t6: ClinicT6, t7: ClinicT7, t8: ClinicT8, t9: ClinicT9, t10: ClinicT10, t11: ClinicT11, t12: ClinicT12, t13: ClinicT13, t14: ClinicT14, t15: ClinicT15, t16: ClinicT16 },
  hospital: { classic: HospitalClassic, t2: HospitalT2, t3: HospitalT3, t4: HospitalT4, t5: HospitalT5 },
  card: { classic: CardClassic, t2: CardT2, t3: CardT3, t4: CardT4, t5: CardT5, t6: CardT6, t7: CardT7, t8: CardT8, t9: CardT9, t10: CardT10, t11: CardT11, t12: CardT12, t13: CardT13, t14: CardT14, t15: CardT15, t16: CardT16, t17: CardT17 },
};

const docks = (m: { PHONE_DOCK: CardDocks["phone"]; PRINT_DOCK: CardDocks["print"] }): CardDocks => ({ phone: m.PHONE_DOCK, print: m.PRINT_DOCK });

/** Where each card design draws its buttons on the phone and print cards (for the clickable PDFs). */
export const cardDocks: Record<DoctorTemplateKey, CardDocks> = {
  classic: docks(classicCard),
  t2: docks(t2Card),
  t3: docks(t3Card),
  t4: docks(t4Card),
  t5: docks(t5Card),
  t6: docks(t6Card),
  t7: docks(t7Card),
  t8: docks(t8Card),
  t9: docks(t9Card),
  t10: docks(t10Card),
  t11: docks(t11Card),
  t12: docks(t12Card),
  t13: docks(t13Card),
  t14: docks(t14Card),
  t15: docks(t15Card),
  t16: docks(t16Card),
  t17: docks(t17Card),
};

/** Keys whose slot status is "ready", per type (see lib/public/templates.ts). */
export interface ReadyTemplates {
  portfolio: readonly string[];
  clinic?: readonly string[];
  hospital?: readonly string[];
}

/** The slot key that renders: `key` when it exists and is ready, else Classic. */
function resolveKey<K extends TemplateKey>(map: Record<K, unknown>, key: string, ready: readonly string[] | undefined): K {
  const k = key as K;
  return Object.hasOwn(map, k) && map[k] && (k === DEFAULT_TEMPLATE_KEY || !ready || ready.includes(k)) ? k : (DEFAULT_TEMPLATE_KEY as K);
}

function resolve<K extends TemplateKey, T>(map: Record<K, T>, key: string, ready: readonly string[] | undefined): T {
  return map[resolveKey(map, key, ready)];
}

/** Slot → component; a slot that isn't ready falls back to Classic. */
export function resolvePortfolioTemplate(key: string, ready?: ReadyTemplates): ComponentType<PortfolioTemplateProps> {
  return resolve(registry.portfolio, key, ready?.portfolio);
}

/** Clinic / hospital site slot → component (Classic unless the slot is ready). */
export function resolveSiteTemplate(kind: "clinic" | "hospital", key: string, ready?: ReadyTemplates): ComponentType<SiteTemplateProps> {
  return resolve(registry[kind], key, ready ? (ready[kind] ?? []) : undefined);
}

/** The card of a website design (`portfolioTemplateId`); Classic when that design isn't ready. */
export function resolveCardTemplate(designKey: string, ready?: ReadyTemplates): ComponentType<CardTemplateProps> {
  return resolve(registry.card, designKey, ready?.portfolio);
}

/** Where that card's buttons are on the phone and print cards. */
export function resolveCardDock(designKey: string, ready?: ReadyTemplates): CardDocks {
  return cardDocks[resolveKey(registry.card, designKey, ready?.portfolio)];
}
