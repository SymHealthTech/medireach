import type { Metadata } from "next";
import { DemoOwnerCardPage } from "@/components/demo-sites/DemoCards";
import { demoParams } from "@/components/demo-sites/shared";

export const metadata: Metadata = { title: { absolute: "Demo clinic visiting card, clinic view – MediReach" }, robots: { index: false, follow: true } };

export function generateStaticParams() {
  return demoParams("clinic");
}

/** The demo clinic's card tools, as the clinic sees them after logging in. */
export default function Page({ params }: { params: Promise<{ key: string }> }) {
  return <DemoOwnerCardPage kind="clinic" params={params} />;
}
