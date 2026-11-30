import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CardFrame } from "@/components/cards/CardFrame";
import { PatientShare } from "@/components/cards/CardShare";
import { CardPageHeader, cardPdfHref } from "@/components/cards/DigitalCardPage";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS } from "@/fixtures/demo-clinics";
import { resolveSiteCardTemplate, siteCardProps } from "@/lib/cards/render";
import { absUrl } from "@/lib/site";
import { CARD_SIZE } from "@/templates/types";

export const metadata: Metadata = { title: { absolute: "Demo clinic visiting card – MediReach" }, robots: { index: false, follow: true } };

export function generateStaticParams() {
  return DEMO_CLINICS.map((c) => ({ key: c.key }));
}

/** The demo clinic's digital visiting card, exactly as patients see a live one. */
export default async function DemoClinicCardPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const s = DEMO_PUBLIC_CLINICS[key];
  if (!s) notFound();
  const Card = resolveSiteCardTemplate(s.siteTemplateId);
  const { width, height } = CARD_SIZE.phone;
  return (
    <div className="flex min-h-dvh flex-col bg-mist">
      <div className="bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">
        Demo card — this clinic is fictional.{" "}
        <Link href="/" className="underline">
          Get your own
        </Link>
      </div>
      <CardPageHeader
        backHref={`/sample/clinic/${key}`}
        backLabel="Back"
        toggle={{ current: "patient", patientHref: `/sample/clinic/${key}/card`, doctorHref: `/sample/clinic/${key}/card/clinic`, ownerLabel: "Clinic" }}
      />
      <main className="mx-auto flex w-full max-w-[420px] flex-col gap-4 px-4 pb-4 pt-5 sm:py-12">
        <h1 className="sr-only">{s.name} – visiting card</h1>
        <CardFrame width={width} height={height} label={`${s.name} – visiting card`} className="rounded-3xl" interactive fallbackScale={0.33}>
          <Card {...siteCardProps(s, "phone", "html", { links: true })} />
        </CardFrame>
        <PatientShare url={absUrl(`/sample/clinic/${key}/card`)} title={s.name} pdfHref={cardPdfHref("card")} />
      </main>
    </div>
  );
}
