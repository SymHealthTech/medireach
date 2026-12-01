import "server-only";
import type { Metadata } from "next";
import Link from "next/link";
import { ClinicDesignSwitcher } from "@/components/public/ClinicDesignSwitcher";
import { SiteView } from "@/components/public/SiteView";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoNoun } from "@/fixtures/demo-clinics";
import { loadDemo, type DemoKind, type DemoParams } from "./shared";

export { demoParams } from "./shared";

// --------------------------------------------------------------- Website

export async function demoSiteMetadata(kind: DemoKind, params: DemoParams): Promise<Metadata> {
  const { key } = await params;
  const s = DEMO_PUBLIC_CLINICS[key];
  if (!s || s.kind !== kind) return {};
  return {
    title: { absolute: `${s.name} – ${s.category?.name ?? demoNoun(DEMO_CLINICS.find((c) => c.key === key)!)} in ${s.address.area.name}, ${s.address.city.name} (demo website)` },
    description: `${s.shortDescription ?? ""} A MediReach demo website for a fictional ${kind}.`.trim(),
    robots: { index: false, follow: true },
  };
}

export async function DemoSitePage({ kind, params }: { kind: DemoKind; params: DemoParams }) {
  const c = await loadDemo(kind, params);
  const site = DEMO_PUBLIC_CLINICS[c.key]!;
  return (
    <>
      <div data-demo-chrome className="relative z-[60] bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">
        Demo website — {site.name}, its doctors and patients are fictional.{" "}
        <Link href="/" className="underline">
          Get a website like this
        </Link>
      </div>
      <SiteView site={site} ready={{ portfolio: [], [kind]: [site.siteTemplateId] }} jsonLd={false} />
      <ClinicDesignSwitcher current={site.siteTemplateId} kind={kind} />
    </>
  );
}
