import type { Metadata } from "next";
import { HospitalView } from "@/components/public/HospitalView";
import { DemoSitePage, demoParams, demoSiteMetadata } from "@/components/demo-sites/DemoSitePages";

/** Demo hospital website (fictional, noindex). Shared with the other demo sites in components/demo-sites. */
export function generateStaticParams() {
  return demoParams("hospital");
}

export function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  return demoSiteMetadata("hospital", params);
}

export default function Page({ params }: { params: Promise<{ key: string }> }) {
  return <DemoSitePage kind="hospital" View={HospitalView} params={params} />;
}
