import type { Metadata } from "next";
import { TransactionsView } from "@/components/practice/pages";
import { practiceKey } from "@/lib/appointments/practice";
import { requireDoctorPage } from "@/lib/auth/doctor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Transactions – MediReach" } };

export default async function DoctorPageTransactions({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requireDoctorPage();
  const sp = await searchParams;
  return <TransactionsView practice={practiceKey("doctor", me.doctor._id)} base="/account" {...(sp.period ? { period: sp.period } : {})} {...(sp.value ? { value: sp.value } : {})} />;
}
