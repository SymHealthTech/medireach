import type { Metadata } from "next";
import Link from "next/link";
import { LogIn, Play } from "lucide-react";
import { AppFeatureGrid, AppShots, PrivacyNote, RoleCards } from "@/components/home/Appointments";
import { MotionRoot } from "@/components/home/MotionRoot";
import { FloatingWhatsApp } from "@/components/marketing/FloatingWhatsApp";
import { LeadPanel, ProductHero } from "@/components/marketing/ProductPage";
import { Reveal } from "@/components/marketing/Reveal";
import { Eyebrow, FaqList, SectionTitle } from "@/components/marketing/Sections";
import { APPOINTMENT_PAGE, APPOINTMENTS } from "@/content/marketing";
import { getPublicSiteData, whatsappHref } from "@/lib/public/site-data";
import { absUrl } from "@/lib/site";

/**
 * /appointment-app: the appointment app that comes with every website (the
 * owner dashboard's queue, patients, fees and receptionist logins). Copy in
 * content/marketing.ts (APPOINTMENTS, APPOINTMENT_PAGE); the screenshots and tiles
 * are shared with the homepage band (components/home/Appointments.tsx).
 */

export const revalidate = 86400; // settings/design changes clear it at once (cache tags); a short timer only re-renders for bots

const TITLE = "Clinic appointment and token queue app for doctors – MediReach";
const DESCRIPTION =
  "An appointment app for doctors, clinics and small hospitals in India: token queue, receptionist logins, fees and returning patients. Included with every MediReach website. No medical data kept.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: absUrl(APPOINTMENTS.path) },
  openGraph: { type: "website", url: absUrl(APPOINTMENTS.path), title: TITLE, description: DESCRIPTION },
};

const P = APPOINTMENT_PAGE;
const section = "px-4 py-20 sm:px-6 lg:py-28";

export default async function AppointmentAppPage() {
  const site = await getPublicSiteData();
  const wa = whatsappHref(site.whatsappNumber, P.whatsapp);

  return (
    <MotionRoot>
      <main className="overflow-x-clip">
        <ProductHero
          eyebrow={P.eyebrow}
          title={P.title}
          text={P.text}
          price={P.price}
          waHref={wa}
          waPlacement="appointment_app_hero"
          formHref="/get-started"
          primaryCta={P.primaryCta}
          secondary={{ href: APPOINTMENTS.demo.href.doctor, label: P.secondaryCta }}
          visual={<AppShots priority />}
        />

        {/* What it does */}
        <Reveal as="section" aria-labelledby="features-title" className={`${section} bg-surface`}>
          <div id="features" className="mx-auto max-w-content scroll-mt-20">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <SectionTitle id="features-title">{P.featuresTitle}</SectionTitle>
              <p className="mt-4 text-lg text-body/85">{P.featuresText}</p>
            </div>
            <AppFeatureGrid tone="light" />
            <PrivacyNote tone="light" className="mt-5" />
          </div>
        </Reveal>

        {/* Doctor and receptionist */}
        <Reveal as="section" aria-labelledby="roles-title" className={`${section} bg-mint`}>
          <div className="mx-auto max-w-content">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <SectionTitle id="roles-title">{P.rolesTitle}</SectionTitle>
              <p className="mt-4 text-lg text-body/85">{P.rolesText}</p>
            </div>
            <RoleCards tone="light" className="mx-auto max-w-4xl md:grid-cols-2" />
          </div>
        </Reveal>

        {/* A day with the app */}
        <section aria-labelledby="day-title" className={`${section} mr-ink-bg text-paper`}>
          <Reveal className="mx-auto max-w-content">
            <Eyebrow light>{APPOINTMENTS.eyebrow}</Eyebrow>
            <SectionTitle id="day-title" light>
              {P.dayTitle}
            </SectionTitle>
            <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {P.day.map((d, i) => (
                <li key={d.title} data-reveal-item className="rounded-2xl border border-paper/15 bg-paper/[.04] p-6">
                  <span className="flex size-10 items-center justify-center rounded-full bg-marigold font-display text-lg font-semibold text-white">{i + 1}</span>
                  <h3 className="mt-4 text-lg font-semibold">{d.title}</h3>
                  <p className="mt-2 text-paper/75">{d.text}</p>
                </li>
              ))}
            </ol>
            <div data-reveal-item className="mt-10 rounded-2xl border border-marigold/40 bg-marigold/10 p-6 sm:p-8">
              <h3 className="font-display text-2xl font-semibold">{P.demoTitle}</h3>
              <p className="mt-2 max-w-2xl text-paper/75">{P.demoText}</p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {(["doctor", "clinic", "hospital"] as const).map((k, i) => (
                  <Link
                    key={k}
                    href={APPOINTMENTS.demo.href[k]}
                    className={
                      i === 0
                        ? "inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-marigold px-6 font-semibold text-white transition-colors hover:bg-marigold-700 active:scale-[.98]"
                        : "inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] border border-paper/25 px-6 font-semibold text-paper transition-colors hover:bg-paper/10 active:scale-[.98]"
                    }
                  >
                    <Play aria-hidden className="size-4 fill-current" />
                    {P.demoLinks[k]}
                  </Link>
                ))}
              </div>
              <p className="mt-3 text-sm text-paper/60">{APPOINTMENTS.demo.note}</p>
            </div>
          </Reveal>
        </section>

        {/* Existing customers */}
        <Reveal as="section" aria-labelledby="existing-title" className="bg-sage px-4 py-16 sm:px-6">
          <div className="mx-auto flex max-w-content flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <h2 id="existing-title" className="font-display text-2xl font-semibold text-ink lg:text-3xl">
                {P.existingTitle}
              </h2>
              <p className="mt-2 text-lg text-body/85">{P.existingText}</p>
            </div>
            <Link
              href={P.loginHref}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-[10px] bg-ink px-6 font-semibold text-paper transition-colors hover:bg-ink-700 active:scale-[.98]"
            >
              <LogIn aria-hidden className="size-4" />
              {P.existingCta}
            </Link>
          </div>
        </Reveal>

        {/* FAQ */}
        <Reveal as="section" aria-labelledby="faq-title" className={`${section} bg-surface`}>
          <div className="mx-auto max-w-3xl">
            <SectionTitle id="faq-title" className="mb-8 text-center">
              {P.faqTitle}
            </SectionTitle>
            <FaqList items={P.faq} />
          </div>
        </Reveal>

        <LeadPanel title={P.formTitle} source="appointment_app" />
        <FloatingWhatsApp href={wa} watchId="hero-cta" />
      </main>
    </MotionRoot>
  );
}
