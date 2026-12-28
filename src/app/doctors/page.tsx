import type { Metadata } from "next";
import { HubPage } from "@/components/public/HubPage";
import { categoryLinks, clinicsOf, hospitalsOf, loadCity, specialtyLinks } from "@/lib/public/hubs";
import { getMasters } from "@/lib/public/data";
import { absUrl, paths } from "@/lib/site";

/**
 * MediReach's directory: every city with published doctors, clinics or
 * hospitals, linked from the footer of every MediReach page. Without it no
 * page links to the city hubs, and Google can only learn of the websites from
 * the sitemap.
 */
export const revalidate = 86400;

const TITLE = "Find doctors, clinics and hospitals by city";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | MediReach` },
  description: "Doctors, clinics and hospitals on MediReach, by city and specialty: timings, address, phone and website, as provided by them.",
  alternates: { canonical: absUrl("/doctors") },
};

async function cityGroups() {
  const { cities } = await getMasters();
  const loaded = await Promise.all([...cities].sort((a, b) => a.name.localeCompare(b.name, "en")).map((c) => loadCity(c.slug)));
  return loaded.flatMap((ctx) => {
    if (!ctx || ctx.doctors.length + ctx.sites.length === 0) return [];
    const { city, doctors, sites } = ctx;
    const hospitals = hospitalsOf(sites);
    return [
      {
        title: city.name,
        links: [
          { name: `All of ${city.name}`, url: absUrl(paths.city(city.slug)), count: doctors.length + sites.length },
          ...specialtyLinks(ctx, doctors, (s) => absUrl(paths.specialty(city.slug, s.slug))),
          ...categoryLinks(ctx, clinicsOf(sites), (c) => absUrl(paths.clinicCategory(city.slug, c.slug))),
          ...(hospitals.length ? [{ name: "Hospitals", url: absUrl(paths.hospitals(city.slug)), count: hospitals.length }] : []),
        ],
      },
    ];
  });
}

export default async function DirectoryPage() {
  const groups = await cityGroups().catch((err) => {
    console.warn("[doctors] directory: database unavailable.", err);
    return [];
  });
  return (
    <HubPage
      title={TITLE}
      intro={groups.length ? "Choose a city and specialty to see timings, address and contact details, as provided by each doctor, clinic and hospital." : "Doctors, clinics and hospitals will be listed here as they join MediReach."}
      crumbs={[
        { name: "Home", url: absUrl("/") },
        { name: "Doctors, clinics and hospitals", url: absUrl("/doctors") },
      ]}
      linkGroups={groups}
    />
  );
}
