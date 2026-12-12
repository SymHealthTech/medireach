import type { Metadata } from "next";
import { DemoStaff } from "@/components/practice/DemoPractice";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Receptionists (demo) – MediReach" }, robots: { index: false, follow: false } };

/** Demo hospital dashboard: receptionists with fictional data (components/practice/DemoPractice.tsx). Nothing is saved. */
export default function Page() {
  return <DemoStaff />;
}
