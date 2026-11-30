import type { Metadata } from "next";
import { DemoLoginPage, demoParams } from "@/components/demo-sites/DemoSitePages";

export const metadata: Metadata = { title: { absolute: "Clinic login (demo) – Website dashboard" }, robots: { index: false, follow: false } };

export function generateStaticParams() {
  return demoParams("clinic");
}

/** Demo login for the sample clinic dashboard: dummy email and password, shown on the page. */
export default function Page({ params }: { params: Promise<{ key: string }> }) {
  return <DemoLoginPage kind="clinic" params={params} />;
}
