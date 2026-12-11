import { cookies } from "next/headers";
import { Toaster } from "@/components/ui/sonner";
import { LogoutButton } from "@/components/account/LogoutButton";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ownerNav } from "@/components/dashboard/nav";
import { DASH_THEME_COOKIE, LOGOUT_CLASS } from "@/components/dashboard/prefs";
import { practiceKey } from "@/lib/appointments/practice";
import { dayStats } from "@/lib/appointments/service";
import { getCurrentAccount, logoutUrl } from "@/lib/auth/doctor";
import { websiteUrl } from "@/lib/site";
import { Inquiry } from "@/models/Inquiry";
import { Specialty } from "@/models/Specialty";

/**
 * A doctor's login dashboard: their appointment system (queue, patients,
 * transactions, receptionists, settings) and their website tools (requests,
 * editor, health tips, visiting card) in one app-like frame. Clinic and
 * hospital owners without a doctor profile see the account hub here (it
 * draws its own header); each of their sites has its own dashboard.
 */
export default async function DoctorAccountLayout({ children }: { children: React.ReactNode }) {
  const me = await getCurrentAccount();
  const doctor = me?.doctor;
  if (!me || !doctor) {
    return (
      <div className="min-h-dvh bg-paper">
        <Toaster position="top-center" />
        {children}
      </div>
    );
  }

  const [newCount, stats, specialty, store] = await Promise.all([
    Inquiry.countDocuments({ doctorId: doctor._id, status: "new" }),
    dayStats(practiceKey("doctor", doctor._id)),
    doctor.primarySpecialtyId ? Specialty.findById(doctor.primarySpecialtyId).select({ name: 1 }).lean() : null,
    cookies(),
  ]);
  const live = doctor.status === "published" && doctor.citySlug && doctor.slug;
  const site = live ? websiteUrl({ kind: "doctor", citySlug: doctor.citySlug!, slug: doctor.slug!, subdomain: doctor.subdomain, ownDomain: doctor.ownDomain }) : undefined;

  return (
    <DashboardShell
      brand={{ name: me.name, subtitle: specialty?.name ?? "Doctor dashboard", ...(doctor.photo?.url ? { logoUrl: doctor.photo.url } : {}) }}
      nav={ownerNav({
        base: "/account",
        kind: "doctor",
        newRequests: newCount,
        waiting: stats.waiting,
        others: me.sites.map((s) => ({ href: `/account/site/${s._id}`, label: s.name })),
      })}
      initialDark={store.get(DASH_THEME_COOKIE)?.value === "dark"}
      {...(site ? { websiteUrl: site } : {})}
      logout={<LogoutButton to={logoutUrl(me)} className={LOGOUT_CLASS} />}
    >
      {children}
    </DashboardShell>
  );
}
