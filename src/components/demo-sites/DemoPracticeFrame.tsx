import "server-only";
import Link from "next/link";
import { cookies } from "next/headers";
import { LogOut } from "lucide-react";
import { ownerNav } from "@/components/dashboard/nav";
import { DASH_THEME_COOKIE, LOGOUT_CLASS } from "@/components/dashboard/prefs";
import { DemoPracticeProvider, DemoShell } from "@/components/practice/DemoPractice";
import { istDay } from "@/lib/appointments/constants";
import { buildDemoPractice, demoDayStats, type DemoPracticeInput } from "@/lib/appointments/demo";

/**
 * The frame of every demo dashboard (doctor, clinic, hospital): the same
 * app shell and menu as a real login dashboard (the desk app's menu in the
 * receptionist's view), the demo banner, and the fictional appointment data
 * in the browser (DemoPracticeProvider). Changes
 * last until the page is reloaded; nothing is saved.
 */
export async function DemoPracticeFrame({
  kind,
  base,
  brand,
  practice,
  newRequests,
  cardHref,
  websiteHref,
  loginHref,
  children,
}: {
  kind: "doctor" | "site";
  /** /sample/{key}/admin or /sample/{clinic|hospital}/{key}/admin */
  base: string;
  brand: { name: string; subtitle: string; logoUrl?: string };
  practice: Omit<DemoPracticeInput, "today">;
  newRequests: number;
  cardHref: string;
  websiteHref: string;
  loginHref: string;
  children: React.ReactNode;
}) {
  const store = await cookies();
  const input: DemoPracticeInput = { ...practice, today: istDay() };
  const waiting = demoDayStats(buildDemoPractice(input), input.today).waiting;
  const who = kind === "doctor" ? "doctor" : practice.hospital ? "hospital" : "clinic";
  return (
    <DemoPracticeProvider input={input} base={base}>
      <DemoShell
        brand={brand}
        ownerNav={ownerNav({ base, kind, newRequests, waiting, cardHref, others: [] })}
        initialDark={store.get(DASH_THEME_COOKIE)?.value === "dark"}
        websiteUrl={websiteHref}
        logout={
          <Link href={loginHref} className={LOGOUT_CLASS}>
            <LogOut className="size-4" /> Log out
          </Link>
        }
      >
        <p data-demo-chrome className="mb-5 rounded-xl bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">
          Demo dashboard: the {who}, patients and requests are fictional. Changes are not saved.
        </p>
        {children}
      </DemoShell>
    </DemoPracticeProvider>
  );
}
