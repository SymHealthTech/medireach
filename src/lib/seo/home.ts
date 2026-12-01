import { BRAND, FAQ, PRICING } from "@/content/marketing";
import type { PriceKey } from "@/lib/constants";
import { absUrl, SITE_URL } from "@/lib/site";

/**
 * Homepage JSON-LD: what MediReach offers (websites for doctors, clinics and
 * hospitals anywhere in India, with each plan's setup price from Settings)
 * and the FAQ as shown on the page. The Organization and WebSite nodes come
 * from the marketing layout (`siteJsonLd`); this joins them by `@id`.
 */
export function homeJsonLd(prices: Record<PriceKey, number>) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${SITE_URL}/#service`,
        name: "Websites for doctors, clinics and hospitals",
        serviceType: "Website design for doctors, clinics and hospitals",
        description: BRAND.line,
        url: absUrl("/"),
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: { "@type": "Country", name: "India" },
        offers: PRICING.plans.map((p) => ({
          "@type": "Offer",
          name: p.name,
          description: p.audience,
          price: prices[p.setup],
          priceCurrency: "INR",
          url: absUrl("/pricing"),
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: FAQ.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
}
