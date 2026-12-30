import type { ComponentType } from "react";
import HospitalClassic from "@/templates/hospital/classic";
import HospitalT2 from "@/templates/hospital/t2";
import HospitalT3 from "@/templates/hospital/t3";
import HospitalT4 from "@/templates/hospital/t4";
import HospitalT5 from "@/templates/hospital/t5";
import type { BaseTemplateKey } from "@/lib/constants";
import { resolve, type ReadyTemplates } from "@/templates/resolve";
import type { SiteTemplateProps } from "@/templates/types";

/** Hospital website designs (see registry.ts). Hospital pages import only this, so they never ship the other designs' scripts. */
export const hospitalTemplates: Record<BaseTemplateKey, ComponentType<SiteTemplateProps>> = { classic: HospitalClassic, t2: HospitalT2, t3: HospitalT3, t4: HospitalT4, t5: HospitalT5 };

/** Slot → component; Classic unless the slot is ready. */
export function resolveHospitalTemplate(key: string, ready?: ReadyTemplates): ComponentType<SiteTemplateProps> {
  return resolve(hospitalTemplates, key, ready ? (ready.hospital ?? []) : undefined);
}
