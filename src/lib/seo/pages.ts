import { slugify } from "@/lib/slug";
import type { PublicClinic, PublicDoctor, PublicEstablishment, PublicSiteDoctor } from "@/templates/types";

/**
 * Extra pages on a website for the names patients search that have no website
 * of their own:
 *
 * - a clinic's or hospital's doctor without a MediReach portfolio gets
 *   shreeskin.medireach.co.in/doctors/dr-neha-joshi, so a search for the
 *   doctor finds the clinic;
 * - a doctor's clinic without a website gets
 *   amit.medireach.co.in/clinics/shah-clinic, so a search for the clinic
 *   finds the doctor.
 *
 * A doctor or clinic that has its own website is linked to it instead: a
 * second page here would compete with that website for the same name. Worked
 * out from the public data on render (nothing stored), so every new website
 * has them at once.
 */

export interface SiteDoctorPage {
  slug: string;
  url: string;
  doctor: PublicSiteDoctor;
}

export interface DoctorClinicPage {
  slug: string;
  url: string;
  clinic: PublicClinic;
}

/** Too short to be anyone's page address ("dr", "-"). */
const MIN_SLUG = 4;

function uniqueSlug(used: Set<string>, ...candidates: string[]): string | null {
  const base = slugify(candidates[0]!);
  if (base.length < MIN_SLUG) return null;
  for (const c of candidates.map(slugify)) {
    if (!used.has(c)) {
      used.add(c);
      return c;
    }
  }
  for (let n = 2; ; n++) {
    if (!used.has(`${base}-${n}`)) {
      used.add(`${base}-${n}`);
      return `${base}-${n}`;
    }
  }
}

/** Pages exist only on a site's own address (subdomain or own domain). */
export function siteDoctorPages(s: PublicEstablishment): SiteDoctorPage[] {
  if (s.websiteUrl === s.url) return [];
  const used = new Set<string>();
  return s.doctors.flatMap((doctor) => {
    if (doctor.id) return []; // has a portfolio website
    const slug = uniqueSlug(used, doctor.name);
    return slug ? [{ slug, url: `${s.websiteUrl}/doctors/${slug}`, doctor }] : [];
  });
}

export function doctorClinicPages(d: PublicDoctor): DoctorClinicPage[] {
  if (d.websiteUrl === d.url) return [];
  const used = new Set<string>();
  return d.clinics.flatMap((clinic) => {
    if (clinic.site) return []; // has its own website
    const slug = uniqueSlug(used, clinic.name, `${clinic.name} ${clinic.area.name}`);
    return slug ? [{ slug, url: `${d.websiteUrl}/clinics/${slug}`, clinic }] : [];
  });
}

/**
 * The site with "View profile" links to those pages, for its website and
 * listing. A doctor's outside profile (Practo) stays their link.
 */
export function withDoctorPages(s: PublicEstablishment): PublicEstablishment {
  const byName = new Map<string, string>();
  for (const p of siteDoctorPages(s)) if (!byName.has(p.doctor.name)) byName.set(p.doctor.name, p.url);
  if (byName.size === 0) return s;
  const link = (d: PublicSiteDoctor): PublicSiteDoctor => (d.id || d.url || !byName.has(d.name) ? d : { ...d, url: byName.get(d.name)! });
  return { ...s, doctors: s.doctors.map(link), departments: s.departments.map((dep) => ({ ...dep, doctors: dep.doctors.map(link) })) };
}
