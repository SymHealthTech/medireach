import "server-only";
import { PUBLISHED_LIVE } from "@/lib/public/data";
import { DoctorProfile } from "@/models/DoctorProfile";
import { Establishment } from "@/models/Establishment";

/**
 * Doctors and clinics/hospitals that look like they belong together (the same
 * name in the same city) but aren't linked. A link makes each website show
 * and link to the other, which is how a search for one finds both. Only
 * suggested, never made automatically: two doctors can share a name.
 */
export interface LinkSuggestion {
  doctor: { id: string; name: string };
  site: { id: string; name: string; kind: "clinic" | "hospital" };
  /** Whose page names the other. */
  because: "clinic-name" | "doctor-name";
}

/** "Dr. Neha  Joshi" and "dr neha joshi" are the same name. */
export const plainName = (s: string) =>
  s
    .toLowerCase()
    .replace(/^\s*dr\.?\s+/, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

export async function linkSuggestions(): Promise<LinkSuggestion[]> {
  const [doctors, sites] = await Promise.all([
    DoctorProfile.find(PUBLISHED_LIVE).select({ title: 1, firstName: 1, lastName: 1, displayName: 1, "clinics.name": 1, "clinics.cityId": 1, "clinics.establishmentId": 1, establishmentIds: 1 }).lean(),
    Establishment.find(PUBLISHED_LIVE).select({ kind: 1, name: 1, "address.cityId": 1, "doctors.name": 1, "doctors.doctorProfileId": 1 }).lean(),
  ]);
  const sitesByName = new Map<string, typeof sites>();
  const sitesByDoctor = new Map<string, typeof sites>();
  const add = (map: Map<string, typeof sites>, key: string, s: (typeof sites)[number]) => map.set(key, [...(map.get(key) ?? []), s]);
  for (const s of sites) {
    const city = String(s.address?.cityId ?? "");
    add(sitesByName, `${plainName(s.name)}|${city}`, s);
    for (const x of s.doctors ?? []) if (!x.doctorProfileId && x.name) add(sitesByDoctor, `${plainName(x.name)}|${city}`, s);
  }

  const out = new Map<string, LinkSuggestion>();
  for (const d of doctors) {
    const name = d.displayName || [d.title || "Dr.", d.firstName, d.lastName].filter(Boolean).join(" ");
    const linked = new Set([...(d.establishmentIds ?? []), ...d.clinics.map((c) => c.establishmentId)].filter(Boolean).map(String));
    const suggest = (s: (typeof sites)[number], because: LinkSuggestion["because"]) => {
      const key = `${d._id}|${s._id}`;
      const listed = (s.doctors ?? []).some((x) => x.doctorProfileId && String(x.doctorProfileId) === String(d._id));
      if (linked.has(String(s._id)) || listed || out.has(key)) return;
      out.set(key, { doctor: { id: String(d._id), name }, site: { id: String(s._id), name: s.name, kind: s.kind }, because });
    };
    for (const c of d.clinics) {
      const city = String(c.cityId ?? "");
      if (c.name) for (const s of sitesByName.get(`${plainName(c.name)}|${city}`) ?? []) suggest(s, "clinic-name");
      for (const s of sitesByDoctor.get(`${plainName(`${d.firstName} ${d.lastName}`)}|${city}`) ?? []) suggest(s, "doctor-name");
    }
  }
  return [...out.values()];
}
