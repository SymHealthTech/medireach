import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TransactionsView } from "@/components/practice/pages";
import { practiceKey } from "@/lib/appointments/practice";
import { requireAccountPage } from "@/lib/auth/doctor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Transactions – MediReach" } };

export default async function SitePageTransactions({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requireAccountPage();
  const { id } = await params;
  const site = me.sites.find((s) => String(s._id) === id);
  if (!site) notFound();
  const sp = await searchParams;
  return <TransactionsView practice={practiceKey("site", site._id)} base={`/account/site/${id}`} {...(sp.period ? { period: sp.period } : {})} {...(sp.value ? { value: sp.value } : {})} />;
}
