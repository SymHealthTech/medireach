import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { LogoutButton } from "@/components/account/LogoutButton";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ownerNav } from "@/components/dashboard/nav";
import { DASH_THEME_COOKIE, LOGOUT_CLASS } from "@/components/dashboard/prefs";
import { practiceKey } from "@/lib/appointments/practice";
import { dayStats } from "@/lib/appointments/service";
import { logoutUrl, requireAccountPage } from "@/lib/auth/doctor";
import { websiteUrl } from "@/lib/site";
import { ClinicCategory } from "@/models/ClinicCategory";
import { Inquiry } from "@/models/Inquiry";

/**
 * A clinic's or hospital's login dashboard (the owner after logging in): the
 * appointment system and the website tools in one app-like frame, with its
 * logo and name, and links to the owner's other dashboards when the login
 * owns more than this one.
 */
export default async function SiteDashboardLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const me = await requireAccountPage();
  const { id } = await params;
  const site = me.sites.find((s) => String(s._id) === id);
  if (!site) notFound();
  const [newCount, stats, category, store] = await Promise.all([
    Inquiry.countDocuments({ siteId: site._id, status: "new" }),
    dayStats(practiceKey("site", site._id)),
    site.categoryId ? ClinicCategory.findById(site.categoryId).select({ name: 1 }).lean() : null,
    cookies(),
  ]);
  const live = site.status === "published" && site.citySlug && site.slug;
  const pageUrl = live ? websiteUrl({ kind: site.kind, citySlug: site.citySlug!, slug: site.slug!, subdomain: site.subdomain, ownDomain: site.ownDomain }) : undefined;
  const others = [
    ...(me.doctor ? [{ href: "/account", label: `${me.name} (doctor)` }] : []),
    ...me.sites.filter((s) => String(s._id) !== id).map((s) => ({ href: `/account/site/${s._id}`, label: s.name })),
  ];
  return (
    <DashboardShell
      brand={{ name: site.name, subtitle: category?.name ?? (site.kind === "hospital" ? "Hospital dashboard" : "Clinic dashboard"), ...(site.logo?.url ? { logoUrl: site.logo.url } : {}) }}
      nav={ownerNav({ base: `/account/site/${id}`, kind: "site", newRequests: newCount, waiting: stats.waiting, cardHref: `/account/site/${id}/card`, others })}
      initialDark={store.get(DASH_THEME_COOKIE)?.value === "dark"}
      {...(pageUrl ? { websiteUrl: pageUrl } : {})}
      logout={<LogoutButton to={logoutUrl(me, site)} className={LOGOUT_CLASS} />}
    >
      {children}
    </DashboardShell>
  );
}
