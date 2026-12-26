import "server-only";
import Link from "next/link";
import { CardFrame } from "@/components/cards/CardFrame";
import { PatientShare } from "@/components/cards/CardShare";
import { CardPageFooter, CardPageHeader, cardPdfHref } from "@/components/cards/DigitalCardPage";
import { SiteCardOwnerView } from "@/components/cards/SiteCardOwnerView";
import { cardFileResponse } from "@/lib/cards/files";
import { CARD_FILES, resolveSiteCardTemplate, siteCardProps, siteCardSource, type CardFile } from "@/lib/cards/render";
import { absUrl } from "@/lib/site";
import { CARD_SIZE } from "@/templates/types";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoKind, demoNoun } from "@/fixtures/demo-clinics";
import { loadDemo, type DemoKind, type DemoParams } from "./shared";

// ---------------------------------------------------------- Visiting card

export async function DemoCardPage({ kind, params }: { kind: DemoKind; params: DemoParams }) {
  const c = await loadDemo(kind, params);
  const s = DEMO_PUBLIC_CLINICS[c.key]!;
  const base = demoBase(c);
  const Card = resolveSiteCardTemplate(s.siteTemplateId);
  const { width, height } = CARD_SIZE.phone;
  return (
    <div className="flex min-h-dvh flex-col bg-mist">
      <div data-demo-chrome className="bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">
        Demo card — this {kind} is fictional.{" "}
        <Link href="/" className="underline">
          Get your own
        </Link>
      </div>
      <CardPageHeader backHref={base} backLabel="Back" toggle={{ current: "patient", patientHref: `${base}/card`, doctorHref: `${base}/card/${kind}`, ownerLabel: demoNoun(c) }} />
      <main className="mx-auto flex w-full max-w-[420px] flex-col gap-4 px-4 pb-4 pt-5 sm:py-12">
        <h1 className="sr-only">{s.name} – visiting card</h1>
        <CardFrame width={width} height={height} label={`${s.name} – visiting card`} className="rounded-3xl" interactive fallbackScale={0.33}>
          <Card {...siteCardProps(s, "phone", "html", { links: true })} />
        </CardFrame>
        <PatientShare url={absUrl(`${base}/card`)} title={s.name} pdfHref={cardPdfHref("card")} />
      </main>
    </div>
  );
}

export async function DemoOwnerCardPage({ kind, params }: { kind: DemoKind; params: DemoParams }) {
  const c = await loadDemo(kind, params);
  const s = DEMO_PUBLIC_CLINICS[c.key]!;
  const base = demoBase(c);
  return (
    <div className="min-h-dvh bg-mist">
      <div data-demo-chrome className="bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">
        Demo — this is what the {kind} sees after logging in. Patients only see the card.{" "}
        <Link href="/" className="underline">
          Get your own
        </Link>
      </div>
      <CardPageHeader backHref={`${base}/admin`} backLabel="Dashboard" toggle={{ current: "doctor", patientHref: `${base}/card`, doctorHref: `${base}/card/${kind}`, ownerLabel: demoNoun(c) }} />
      <SiteCardOwnerView site={s} cardUrl={absUrl(`${base}/card`)} filesBase={`${base}/card`} version={s.updatedAt} />
      <CardPageFooter by={`the ${kind}`} />
    </div>
  );
}

/** Card downloads (phone/print PNG and PDF); the logo lives in public/, so the image renderer gets an absolute URL. */
/** One demo card file. Static routes call this: never read the request (see app/sample/[key]/card/[file]/route.ts). */
export async function demoCardFile(kind: DemoKind, params: Promise<{ key: string; file: string }>) {
  const { key, file } = await params;
  const c = DEMO_CLINICS.find((x) => x.key === key && demoKind(x) === kind);
  const sample = c ? DEMO_PUBLIC_CLINICS[key] : undefined;
  if (!sample || !(file in CARD_FILES)) return new Response("Not found", { status: 404 });
  // Logos in public/ become absolute site URLs in siteCardProps.
  return cardFileResponse(siteCardSource(sample), file as CardFile, { cacheControl: "public, max-age=3600", download: false, owner: `demo-${kind}-${key}` });
}
