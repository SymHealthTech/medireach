import type { Metadata } from "next";
import { DemoCardPage, demoParams } from "@/components/demo-sites/DemoSitePages";

export const metadata: Metadata = { title: { absolute: "Demo clinic visiting card – MediReach" }, robots: { index: false, follow: true } };

export function generateStaticParams() {
  return demoParams("clinic");
}

export default function Page({ params }: { params: Promise<{ key: string }> }) {
  return <DemoCardPage kind="clinic" params={params} />;
}
