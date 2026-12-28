import type { Metadata } from "next";
import { SampleSiteView } from "@/components/public/SampleSiteView";
import { SAMPLE_KEYS, SAMPLE_PUBLIC_DOCTORS } from "@/fixtures/sample-public";

/**
 * Public sample pages (/sample/gp, /sample/consultant) linked from the
 * homepage. Fictional doctors rendered with the real templates; `?design=t2`
 * picks a design. The floating switcher opens each design with its own demo
 * doctor (SAMPLE_DESIGNS[].sample), so the five demos show five doctors.
 * noindex, clearly labelled, and without the doctor JSON-LD.
 *
 * Static: never read searchParams here (it would render on every visit).
 * next.config.mjs rewrites ?design=… to ./design/[design], also static.
 */
export function generateStaticParams() {
  return SAMPLE_KEYS.map((key) => ({ key }));
}

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const { key } = await params;
  const d = SAMPLE_PUBLIC_DOCTORS[key];
  const demo = d?.id.startsWith("demo-");
  const place = d?.clinics[0] ? `${d.clinics[0].area.name}, ${d.clinics[0].city.name}` : "";
  return {
    title: { absolute: d && demo ? `${d.fullName} – ${d.primarySpecialty?.name ?? "Doctor"} in ${place} (demo website)` : "Sample doctor page – MediReach" },
    description: d && demo ? `${d.shortBio ?? ""} A MediReach demo website for a fictional doctor.`.trim() : "An example MediReach page for a made-up doctor.",
    robots: { index: false, follow: true },
  };
}

export default async function SamplePage({ params }: { params: Promise<{ key: string }> }) {
  return <SampleSiteView sampleKey={(await params).key} />;
}
