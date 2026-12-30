import type { Metadata } from "next";
import { ClinicView } from "@/components/public/ClinicView";
import { DemoSitePage, demoParams, demoSiteMetadata } from "@/components/demo-sites/DemoSitePages";

/** Demo clinic website (fictional, noindex). Shared with the other demo sites in components/demo-sites. */
export function generateStaticParams() {
  return demoParams("clinic");
}

export function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  return demoSiteMetadata("clinic", params);
}

export default function Page({ params }: { params: Promise<{ key: string }> }) {
  return <DemoSitePage kind="clinic" View={ClinicView} params={params} />;
}
