import type { Metadata } from "next";
import { Siren } from "lucide-react";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { AppointmentsShowcase } from "@/components/home/Appointments";
import { MotionRoot } from "@/components/home/MotionRoot";
import { MultiDoctorDiagram } from "@/components/home/Sections";
import { FloatingWhatsApp } from "@/components/marketing/FloatingWhatsApp";
import { HowItWorksSection, IncludedGrid, LeadPanel, PickDesignsSection, ProductHero } from "@/components/marketing/ProductPage";
import { Reveal } from "@/components/marketing/Reveal";
import { FaqList, SectionTitle } from "@/components/marketing/Sections";
import { FAQ, FOR_HOSPITALS } from "@/content/marketing";
import { heroSlides, kindOrder } from "@/lib/home-gallery";
import { getPublicSiteData, rupees, whatsappHref } from "@/lib/public/site-data";
import { absUrl } from "@/lib/site";

export const revalidate = 86400; // settings/design changes clear it at once (cache tags); a short timer only re-renders for bots

export const metadata: Metadata = {
  title: { absolute: "Hospital websites in India for hospitals up to 10 beds – MediReach" },
  description:
    "Websites for small hospitals (up to 10 beds) anywhere in India: departments, doctors, facilities, beds, insurance/TPA list and 24×7 contact. Visiting card included.",
  alternates: { canonical: absUrl("/for-hospitals") },
};

const SHARED_FAQ = /order and pay|NMC|appointment|every year|own domain/i;

export default async function ForHospitalsPage() {
  const site = await getPublicSiteData();
  const p = site.prices;
  const wa = whatsappHref(site.whatsappNumber, FOR_HOSPITALS.whatsapp);

  return (
    <MotionRoot>
      <main>
        <ProductHero
          eyebrow={FOR_HOSPITALS.eyebrow}
          title={FOR_HOSPITALS.title}
          text={FOR_HOSPITALS.text}
          price={FOR_HOSPITALS.price.replace("{setup}", rupees(p.hospitalSetup)).replace("{renewal}", rupees(p.renewalHospital))}
          waHref={wa}
          waPlacement="for_hospitals_hero"
          formHref="/get-started/hospital"
          primaryCta={FOR_HOSPITALS.primaryCta}
          secondary={{ href: "#designs", label: FOR_HOSPITALS.secondaryCta }}
          visual={
            <HeroShowcase
              slides={heroSlides(kindOrder("hospital"), "design")}
              chip={
                <span className="inline-flex items-center gap-1.5 text-ink">
                  <Siren className="size-3.5 text-clay" strokeWidth={2} /> {FOR_HOSPITALS.emergencyChip}
                </span>
              }
            />
          }
        />

        <IncludedGrid title={FOR_HOSPITALS.includedTitle} items={FOR_HOSPITALS.included} />

        <PickDesignsSection kind="hospital" waNumber={site.whatsappNumber} />

        <AppointmentsShowcase kind="hospital" />

        <Reveal as="section" aria-labelledby="consultants-title" className="bg-sage px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-content items-center gap-12 lg:grid-cols-2">
            <div className="space-y-5">
              <SectionTitle id="consultants-title">{FOR_HOSPITALS.consultantsTitle}</SectionTitle>
              <p className="text-lg text-body/85">{FOR_HOSPITALS.consultantsText.replace("{addon}", rupees(p.doctorAddon))}</p>
            </div>
            <div data-reveal-item>
              <MultiDoctorDiagram centre="Your hospital website" />
            </div>
          </div>
        </Reveal>

        <HowItWorksSection formHref="/get-started/hospital" waHref={wa} waPlacement="for_hospitals_how" />

        <Reveal as="section" aria-labelledby="faq-title" className="bg-surface px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto max-w-3xl">
            <SectionTitle id="faq-title" className="mb-8 text-center">
              {FOR_HOSPITALS.faqTitle}
            </SectionTitle>
            <FaqList items={[...FOR_HOSPITALS.faq, ...FAQ.items.filter((f) => SHARED_FAQ.test(f.q))]} />
          </div>
        </Reveal>

        <LeadPanel title={FOR_HOSPITALS.formTitle} source="hospitals" />
        <FloatingWhatsApp href={wa} watchId="hero-cta" />
      </main>
    </MotionRoot>
  );
}
