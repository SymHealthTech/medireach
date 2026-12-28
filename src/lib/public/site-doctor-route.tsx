import "server-only";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LAPSED_METADATA, LapsedNotice } from "@/components/public/LapsedNotice";
import { DoctorAtSitePage } from "@/components/public/PracticePages";
import { getPublishedEstablishment } from "@/lib/public/establishments";
import { siteDoctorDescription, siteDoctorTitle } from "@/lib/seo/establishment";
import { siteDoctorPages } from "@/lib/seo/pages";
import { SLUG_RE } from "@/lib/slug";

/**
 * A doctor without a portfolio, on their clinic's or hospital's website:
 * shreeskin.medireach.co.in/doctors/dr-neha-joshi (middleware rewrite; 404 on
 * the apex). Rendered on first visit, then cached until the site is edited.
 */
type Params = { city: string; slug: string; doctor: string };

export function siteDoctorRoute(kind: "clinic" | "hospital") {
  async function load(params: Promise<Params>) {
    const { city, slug, doctor } = await params;
    if (![city, slug, doctor].every((x) => SLUG_RE.test(x))) return null;
    const site = await getPublishedEstablishment(kind, city, slug);
    const page = site && siteDoctorPages(site).find((p) => p.slug === doctor);
    return site && page ? { site, page } : null;
  }

  async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
    const hit = await load(params);
    if (!hit) return {};
    const { site: s, page } = hit;
    if (s.lapsed) return LAPSED_METADATA;
    const title = siteDoctorTitle(s, page.doctor);
    const description = siteDoctorDescription(s, page.doctor);
    const image = `${s.url}/opengraph-image`;
    return {
      title: { absolute: title },
      description,
      alternates: { canonical: page.url },
      robots: s.seo.noindex ? { index: false, follow: true } : { index: true, follow: true },
      openGraph: { type: "profile", url: page.url, title, description, siteName: s.name, locale: "en_IN", images: [{ url: image, width: 1200, height: 630 }] },
      twitter: { card: "summary_large_image", title, description, images: [image] },
    };
  }

  async function Page({ params }: { params: Promise<Params> }) {
    const hit = await load(params);
    if (!hit) notFound();
    if (hit.site.lapsed) return <LapsedNotice />;
    return <DoctorAtSitePage site={hit.site} page={hit.page} />;
  }

  return { generateMetadata, Page };
}
