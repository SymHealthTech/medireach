import type { Metadata } from "next";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { AppointmentsShowcase } from "@/components/home/Appointments";
import { MotionRoot } from "@/components/home/MotionRoot";
import { MultiDoctorDiagram } from "@/components/home/Sections";
import { FloatingWhatsApp } from "@/components/marketing/FloatingWhatsApp";
import { HowItWorksSection, IncludedGrid, LeadPanel, PickDesignsSection, ProductHero } from "@/components/marketing/ProductPage";
import { Reveal } from "@/components/marketing/Reveal";
import { FaqList, SectionTitle } from "@/components/marketing/Sections";
import { FAQ, FOR_CLINICS, MULTI_DOCTOR, PRICING_PAGE } from "@/content/marketing";
import { heroSlides, kindOrder } from "@/lib/home-gallery";
import { getPublicSiteData, rupees, whatsappHref } from "@/lib/public/site-data";
import { absUrl } from "@/lib/site";

export const revalidate = 86400; // settings/design changes clear it at once (cache tags); a short timer only re-renders for bots

export const metadata: Metadata = {
  title: { absolute: "Clinic websites in India, designed for your specialty – MediReach" },
  description:
    "Clinic websites anywhere in India: your doctors, services, timings and location, in a design made for your specialty. Digital visiting card included.",
  alternates: { canonical: absUrl("/for-clinics") },
};

const CLINIC_FAQ = /order and pay|NMC|appointment|same design|4 doctors|change timings|own domain/i;

export default async function ForClinicsPage() {
  const site = await getPublicSiteData();
  const p = site.prices;
  const wa = whatsappHref(site.whatsappNumber, FOR_CLINICS.whatsapp);

  return (
    <MotionRoot>
      <main>
        <ProductHero
          eyebrow={FOR_CLINICS.eyebrow}
          title={FOR_CLINICS.title}
          text={FOR_CLINICS.text}
          price={FOR_CLINICS.price.replace("{setup}", rupees(p.clinicSetup)).replace("{renewal}", rupees(p.renewalClinic))}
          waHref={wa}
          waPlacement="for_clinics_hero"
          formHref="/get-started/clinic"
          primaryCta={FOR_CLINICS.primaryCta}
          secondary={{ href: "#designs", label: FOR_CLINICS.secondaryCta }}
          visual={<HeroShowcase slides={heroSlides(kindOrder("clinic"), "design")} />}
        />

        <IncludedGrid title={FOR_CLINICS.includedTitle} items={FOR_CLINICS.included} />

        <PickDesignsSection kind="clinic" waNumber={site.whatsappNumber} />

        <AppointmentsShowcase kind="clinic" />

        <Reveal as="section" aria-labelledby="multi-title" className="bg-sage px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-content items-center gap-12 lg:grid-cols-2">
            <div className="space-y-5">
              <SectionTitle id="multi-title">{MULTI_DOCTOR.title}</SectionTitle>
              <p className="text-lg text-body/85">
                {PRICING_PAGE.doctorsText.replace("{addon}", rupees(p.doctorAddon)).replace("{renewal}", rupees(p.renewalDoctor))}
              </p>
            </div>
            <div data-reveal-item>
              <MultiDoctorDiagram />
            </div>
          </div>
        </Reveal>

        <HowItWorksSection formHref="/get-started/clinic" waHref={wa} waPlacement="for_clinics_how" />

        <Reveal as="section" aria-labelledby="faq-title" className="bg-surface px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto max-w-3xl">
            <SectionTitle id="faq-title" className="mb-8 text-center">
              {FOR_CLINICS.faqTitle}
            </SectionTitle>
            <FaqList items={FAQ.items.filter((f) => CLINIC_FAQ.test(f.q))} />
          </div>
        </Reveal>

        <LeadPanel title={FOR_CLINICS.formTitle} source="clinics" />
        <FloatingWhatsApp href={wa} watchId="hero-cta" />
      </main>
    </MotionRoot>
  );
}
