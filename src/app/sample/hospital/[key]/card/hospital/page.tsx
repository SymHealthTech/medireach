import type { Metadata } from "next";
import { DemoOwnerCardPage } from "@/components/demo-sites/DemoCards";
import { demoParams } from "@/components/demo-sites/shared";

export const metadata: Metadata = { title: { absolute: "Demo hospital visiting card, hospital view – MediReach" }, robots: { index: false, follow: true } };

export function generateStaticParams() {
  return demoParams("hospital");
}

/** The demo hospital's card tools, as the hospital sees them after logging in. */
export default function Page({ params }: { params: Promise<{ key: string }> }) {
  return <DemoOwnerCardPage kind="hospital" params={params} />;
}
