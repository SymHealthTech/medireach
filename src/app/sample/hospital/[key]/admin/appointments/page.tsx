import type { Metadata } from "next";
import { DemoAppointments } from "@/components/practice/DemoPractice";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Appointments (demo) – MediReach" }, robots: { index: false, follow: false } };

/** Demo hospital dashboard: appointments with fictional data (components/practice/DemoPractice.tsx). Nothing is saved. */
export default async function Page({ searchParams }: { searchParams: Promise<{ day?: string; as?: string }> }) {
  const { day, as } = await searchParams;
  return <DemoAppointments {...(day ? { day } : {})} {...(as ? { as } : {})} />;
}
