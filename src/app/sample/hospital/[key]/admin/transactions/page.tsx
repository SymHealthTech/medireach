import type { Metadata } from "next";
import { DemoTransactions } from "@/components/practice/DemoPractice";
import { istDay } from "@/lib/appointments/constants";
import { normalizeDemoPeriod } from "@/lib/appointments/demo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Transactions (demo) – MediReach" }, robots: { index: false, follow: false } };

/** Demo hospital dashboard: transactions with fictional data (components/practice/DemoPractice.tsx). Nothing is saved. */
export default async function Page({ searchParams }: { searchParams: Promise<{ period?: string; value?: string }> }) {
  const sp = await searchParams;
  return <DemoTransactions {...normalizeDemoPeriod(sp.period, sp.value, istDay())} />;
}
