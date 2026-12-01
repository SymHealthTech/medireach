import type { Metadata } from "next";
import { DemoLoginPage } from "@/components/demo-sites/DemoLogin";
import { demoParams } from "@/components/demo-sites/shared";

export const metadata: Metadata = { title: { absolute: "Hospital login (demo) – Website dashboard" }, robots: { index: false, follow: false } };

export function generateStaticParams() {
  return demoParams("hospital");
}

/** Demo login for the sample hospital dashboard: dummy email and password, shown on the page. */
export default function Page({ params }: { params: Promise<{ key: string }> }) {
  return <DemoLoginPage kind="hospital" params={params} />;
}
