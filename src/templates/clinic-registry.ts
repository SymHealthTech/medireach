import type { ComponentType } from "react";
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
import type { ClinicTemplateKey } from "@/lib/constants";
import { resolve, type ReadyTemplates } from "@/templates/resolve";
import type { SiteTemplateProps } from "@/templates/types";

/** Clinic website designs (see registry.ts). Clinic pages import only this, so they never ship the other designs' scripts. */
export const clinicTemplates: Record<ClinicTemplateKey, ComponentType<SiteTemplateProps>> = { classic: ClinicClassic, t2: ClinicT2, t3: ClinicT3, t4: ClinicT4, t5: ClinicT5, t6: ClinicT6, t7: ClinicT7, t8: ClinicT8, t9: ClinicT9, t10: ClinicT10, t11: ClinicT11, t12: ClinicT12, t13: ClinicT13, t14: ClinicT14, t15: ClinicT15, t16: ClinicT16 };

/** Slot → component; Classic unless the slot is ready. */
export function resolveClinicTemplate(key: string, ready?: ReadyTemplates): ComponentType<SiteTemplateProps> {
  return resolve(clinicTemplates, key, ready ? (ready.clinic ?? []) : undefined);
}
