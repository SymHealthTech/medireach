import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LAPSED_METADATA, LapsedNotice } from "@/components/public/LapsedNotice";
import { ClinicOfDoctorPage } from "@/components/public/PracticePages";
import { getPublishedDoctor } from "@/lib/public/data";
import { doctorClinicPages } from "@/lib/seo/pages";
import { clinicPageDescription, clinicPageTitle } from "@/lib/seo/profile";
import { absUrl, paths } from "@/lib/site";
import { SLUG_RE } from "@/lib/slug";

/**
 * A clinic without a website of its own, on its doctor's website:
 * amit.medireach.co.in/clinics/shah-clinic (middleware rewrite; 404 on the
 * apex). Rendered on first visit, then cached until the doctor is edited.
 */
export const dynamic = "force-static"; // made once, then cached; never read the request here
export const revalidate = 604800; // a week: a safety net; edits clear it at once (doctorTag)

type Params = { city: string; slug: string; clinic: string };

export async function generateStaticParams(): Promise<Params[]> {
  return [];
}

async function load(params: Promise<Params>) {
  const { city, slug, clinic } = await params;
  if (![city, slug, clinic].every((x) => SLUG_RE.test(x))) return null;
  const doctor = await getPublishedDoctor(city, slug);
  const page = doctor && doctorClinicPages(doctor).find((p) => p.slug === clinic);
  return doctor && page ? { doctor, page } : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const hit = await load(params);
  if (!hit) return {};
  const { doctor: d, page } = hit;
  if (d.lapsed) return LAPSED_METADATA;
  const title = clinicPageTitle(d, page.clinic);
  const description = clinicPageDescription(d, page.clinic);
  const image = absUrl(`${paths.doctor(d.citySlug, d.slug)}/opengraph-image`);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: page.url },
    robots: d.seo.noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: { type: "website", url: page.url, title, description, siteName: d.fullName, locale: "en_IN", images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ClinicOnDoctorWebsite({ params }: { params: Promise<Params> }) {
  const hit = await load(params);
  if (!hit) notFound();
  if (hit.doctor.lapsed) return <LapsedNotice />;
  return <ClinicOfDoctorPage doctor={hit.doctor} page={hit.page} />;
}
