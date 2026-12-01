import type { Metadata } from "next";
import { DemoLoginPage } from "@/components/demo-sites/DemoLogin";
import { demoParams } from "@/components/demo-sites/shared";

export const metadata: Metadata = { title: { absolute: "Clinic login (demo) – Website dashboard" }, robots: { index: false, follow: false } };

export function generateStaticParams() {
  return demoParams("clinic");
}

/** Demo login for the sample clinic dashboard: dummy email and password, shown on the page. */
export default function Page({ params }: { params: Promise<{ key: string }> }) {
  return <DemoLoginPage kind="clinic" params={params} />;
}
