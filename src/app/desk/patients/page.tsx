import type { Metadata } from "next";
import { PatientsView } from "@/components/practice/pages";
import { requireDeskPage } from "@/lib/auth/desk";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Patients – Reception" } };

export default async function DeskPatientsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const me = await requireDeskPage();
  const { q } = await searchParams;
  return <PatientsView practice={me.practice.key} {...(q ? { q } : {})} />;
}
