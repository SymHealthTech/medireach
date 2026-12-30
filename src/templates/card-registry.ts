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
import type { DoctorTemplateKey } from "@/lib/constants";
import { resolve, resolveKey, type ReadyTemplates } from "@/templates/resolve";
import type { CardTemplateProps } from "@/templates/types";

/** The visiting card of each doctor website design (see registry.ts). */
export const cardTemplates: Record<DoctorTemplateKey, ComponentType<CardTemplateProps>> = { classic: CardClassic, t2: CardT2, t3: CardT3, t4: CardT4, t5: CardT5, t6: CardT6, t7: CardT7, t8: CardT8, t9: CardT9, t10: CardT10, t11: CardT11, t12: CardT12, t13: CardT13, t14: CardT14, t15: CardT15, t16: CardT16, t17: CardT17 };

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

/** The card of a website design (`portfolioTemplateId`); Classic when that design isn't ready. */
export function resolveCardTemplate(designKey: string, ready?: ReadyTemplates): ComponentType<CardTemplateProps> {
  return resolve(cardTemplates, designKey, ready?.portfolio);
}

/** Where that card's buttons are on the phone and print cards. */
export function resolveCardDock(designKey: string, ready?: ReadyTemplates): CardDocks {
  return cardDocks[resolveKey(cardTemplates, designKey, ready?.portfolio)];
}
