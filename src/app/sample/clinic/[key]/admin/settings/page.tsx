import type { Metadata } from "next";
import { DemoSettings } from "@/components/practice/DemoPractice";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Settings (demo) – MediReach" }, robots: { index: false, follow: false } };

/** Demo clinic dashboard: settings with fictional data (components/practice/DemoPractice.tsx). Nothing is saved. */
export default function Page() {
  return <DemoSettings />;
}
