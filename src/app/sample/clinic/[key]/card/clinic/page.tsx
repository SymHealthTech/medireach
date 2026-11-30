import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CardPageFooter, CardPageHeader } from "@/components/cards/DigitalCardPage";
import { SiteCardOwnerView } from "@/components/cards/SiteCardOwnerView";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS } from "@/fixtures/demo-clinics";
import { absUrl } from "@/lib/site";

export const metadata: Metadata = { title: { absolute: "Demo clinic visiting card, clinic view – MediReach" }, robots: { index: false, follow: true } };

export function generateStaticParams() {
  return DEMO_CLINICS.map((c) => ({ key: c.key }));
}

/** The demo clinic's card tools, as the clinic sees them after logging in (share, WhatsApp image, PDFs). */
export default async function DemoClinicCardOwnerPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const s = DEMO_PUBLIC_CLINICS[key];
  if (!s) notFound();
  return (
    <div className="min-h-dvh bg-mist">
      <div className="bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">
        Demo — this is what the clinic sees after logging in. Patients only see the card.{" "}
        <Link href="/" className="underline">
          Get your own
        </Link>
      </div>
      <CardPageHeader
        backHref={`/sample/clinic/${key}/admin`}
        backLabel="Dashboard"
        toggle={{ current: "doctor", patientHref: `/sample/clinic/${key}/card`, doctorHref: `/sample/clinic/${key}/card/clinic`, ownerLabel: "Clinic" }}
      />
      <SiteCardOwnerView site={s} cardUrl={absUrl(`/sample/clinic/${key}/card`)} filesBase={`/sample/clinic/${key}/card`} version={s.updatedAt} />
      <CardPageFooter by="the clinic" />
    </div>
  );
}
