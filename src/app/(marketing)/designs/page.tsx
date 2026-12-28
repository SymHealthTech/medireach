import type { Metadata } from "next";
import { DesignsGallery } from "@/components/marketing/DesignsGallery";
import { absUrl } from "@/lib/site";

export const revalidate = 86400; // settings changes clear it at once (cache tags)

/**
 * Public design gallery: Doctors / Clinics / Hospitals tabs (?for=…), then,
 * as in the website form, the clinic or hospital type and its designs, each
 * with View (the full sample site, /designs/[themeKey] or /sample/gp) and
 * Select, and "Start my form with this design". ?design=<themeKey> opens on
 * that design's type (the homepage "See all designs" link).
 * Wording: "designs", never "templates".
 *
 * Static: never read searchParams here (it would render on every visit).
 * next.config.mjs rewrites ?for= / ?design= to ./for/[kind]/[design], also static.
 */

export const metadata: Metadata = {
  title: { absolute: "Website designs for doctors, clinics and hospitals – MediReach" },
  description:
    "Portfolio website designs for doctors, and designs for skin, dental, eye, ENT, cardiology, Ayurveda, homeopathy, physiotherapy, children's, women's and orthopaedic clinics and small hospitals, each personalised with your own details.",
  alternates: { canonical: absUrl("/designs") },
};

export default function DesignsPage() {
  return <DesignsGallery />;
}
