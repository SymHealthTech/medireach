import {
  Accessibility,
  Activity,
  Ambulance,
  Armchair,
  Car,
  FlaskConical,
  Microscope,
  Pill,
  ScanLine,
  ShieldCheck,
  Siren,
  Syringe,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { describeService } from "@/content/service-descriptions";
import type { ServiceItem } from "@/templates/clinic/t2/Interactive";
import type { PublicEstablishment } from "@/templates/types";

/** Small helpers shared by the clinic designs (templates/clinic/t2, t3…). */

export const LINK_LABELS: Record<string, string> = {
  website: "Website",
  googleBusiness: "Google",
  practo: "Practo",
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
};

export function initials(name: string): string {
  const parts = name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w));
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "+";
}

/** A facility's icon from its name (lab, pharmacy, X-ray…). */
export function facilityIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (/lab|patholog|blood test|sample/.test(n)) return FlaskConical;
  if (/pharm|medic|chemist/.test(n)) return Pill;
  if (/x-?ray|scan|sonograph|ultrasound|imaging/.test(n)) return ScanLine;
  if (/ecg|cardio|monitor/.test(n)) return Activity;
  if (/wheel|lift|ramp|access/.test(n)) return Accessibility;
  if (/park/.test(n)) return Car;
  if (/wait|lounge|seating/.test(n)) return Armchair;
  if (/ambulance/.test(n)) return Ambulance;
  if (/vaccin|injection/.test(n)) return Syringe;
  if (/micro/.test(n)) return Microscope;
  if (/wi-?fi|internet/.test(n)) return Wifi;
  if (/emergenc/.test(n)) return Siren;
  return ShieldCheck;
}

/** Services in the clinic's own groups (order of first appearance); ungrouped last. */
export function serviceGroups(s: PublicEstablishment): { group: string; items: ServiceItem[] }[] {
  const order: string[] = [];
  for (const x of s.services) if (x.group && !order.includes(x.group)) order.push(x.group);
  const item = (x: PublicEstablishment["services"][number]): ServiceItem => {
    const d = describeService(x.name, x.description);
    return { name: x.name, text: d.text, icon: d.icon };
  };
  const groups = order.map((g) => ({ group: g, items: s.services.filter((x) => x.group === g).map(item) }));
  const rest = s.services.filter((x) => !x.group).map(item);
  if (rest.length) groups.push({ group: groups.length ? "Other services" : "All services", items: rest });
  return groups.filter((g) => g.items.length);
}
