import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicDesignSwitcher } from "@/components/public/ClinicDesignSwitcher";
import { SiteView } from "@/components/public/SiteView";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS } from "@/fixtures/demo-clinics";

/**
 * Demo clinic website (/sample/clinic/{key}): a fictional clinic rendered
 * with its clinic design, no database. noindex, clearly labelled, no JSON-LD.
 * The footer's "Clinic login" opens the demo dashboard login.
 */
export function generateStaticParams() {
  return DEMO_CLINICS.map((c) => ({ key: c.key }));
}

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const { key } = await params;
  const s = DEMO_PUBLIC_CLINICS[key];
  if (!s) return {};
  return {
    title: { absolute: `${s.name} – ${s.category?.name ?? "Clinic"} in ${s.address.area.name}, ${s.address.city.name} (demo website)` },
    description: `${s.shortDescription ?? ""} A MediReach demo website for a fictional clinic.`.trim(),
    robots: { index: false, follow: true },
  };
}

export default async function DemoClinicPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const site = DEMO_PUBLIC_CLINICS[key];
  if (!site) notFound();
  return (
    <>
      <div className="relative z-[60] bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">
        Demo website — {site.name}, its doctors and patients are fictional.{" "}
        <Link href="/" className="underline">
          Get a website like this
        </Link>
      </div>
      <SiteView site={site} ready={{ portfolio: [], clinic: [site.siteTemplateId] }} jsonLd={false} />
      <ClinicDesignSwitcher current={site.siteTemplateId} />
    </>
  );
}
