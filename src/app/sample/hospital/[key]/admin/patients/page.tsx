import type { Metadata } from "next";
import { DemoPatients } from "@/components/practice/DemoPractice";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Patients (demo) – MediReach" }, robots: { index: false, follow: false } };

/** Demo hospital dashboard: patients with fictional data (components/practice/DemoPractice.tsx). Nothing is saved. */
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return <DemoPatients {...(q ? { q } : {})} />;
}
