import type { ComponentType } from "react";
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
import type { DoctorTemplateKey } from "@/lib/constants";
import { resolve, type ReadyTemplates } from "@/templates/resolve";
import type { PortfolioTemplateProps } from "@/templates/types";

/** Doctor website designs (see registry.ts). Doctor pages import only this, so they never ship the clinic designs' scripts. */
export const portfolioTemplates: Record<DoctorTemplateKey, ComponentType<PortfolioTemplateProps>> = { classic: ClassicPortfolio, t2: PortfolioT2, t3: PortfolioT3, t4: PortfolioT4, t5: PortfolioT5, t6: PortfolioT6, t7: PortfolioT7, t8: PortfolioT8, t9: PortfolioT9, t10: PortfolioT10, t11: PortfolioT11, t12: PortfolioT12, t13: PortfolioT13, t14: PortfolioT14, t15: PortfolioT15, t16: PortfolioT16, t17: PortfolioT17 };

/** Slot → component; a slot that isn't ready falls back to Classic. */
export function resolvePortfolioTemplate(key: string, ready?: ReadyTemplates): ComponentType<PortfolioTemplateProps> {
  return resolve(portfolioTemplates, key, ready?.portfolio);
}
