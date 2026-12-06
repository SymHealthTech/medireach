import Link from "next/link";
import { notFound } from "next/navigation";
import { LayoutGrid } from "lucide-react";
import { AccountNav } from "@/components/account/AccountNav";
import { DoctorDashboardHeader } from "@/components/account/DoctorDashboardHeader";
import { LogoutButton } from "@/components/account/LogoutButton";
import { logoutUrl, requireAccountPage } from "@/lib/auth/doctor";
import { websiteUrl } from "@/lib/site";
import { Inquiry } from "@/models/Inquiry";

/**
 * A clinic's or hospital's own website dashboard (the owner after logging
 * in): its logo and name in the header, a sidebar (overview, appointment
 * requests, edit website, visiting card) and "All my sites" when the login
 * owns more than this one.
 */
export default async function SiteDashboardLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const me = await requireAccountPage();
  const { id } = await params;
  const site = me.sites.find((s) => String(s._id) === id);
  if (!site) notFound();
  const newCount = await Inquiry.countDocuments({ siteId: site._id, status: "new" });
  const live = site.status === "published" && site.citySlug && site.slug;
  const pageUrl = live ? websiteUrl({ kind: site.kind, citySlug: site.citySlug!, slug: site.slug!, subdomain: site.subdomain, ownDomain: site.ownDomain }) : undefined;
  const more = me.sites.length > 1 || Boolean(me.doctor);
  return (
    <div className="min-h-dvh bg-paper">
      <DoctorDashboardHeader
        name={site.name}
        subtitle={`${site.kind === "hospital" ? "Hospital" : "Clinic"} · Website dashboard`}
        logoUrl={site.logo?.url}
        actions={
          <div className="flex items-center gap-1">
            {more && (
              <Link href="/account" className="hidden min-h-10 items-center gap-2 rounded-[10px] px-3 text-sm font-semibold text-ink hover:bg-mist sm:inline-flex">
                <LayoutGrid className="size-4" /> All my sites
              </Link>
            )}
            <LogoutButton to={logoutUrl(me, site)} />
          </div>
        }
      />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 lg:pt-8">
        <AccountNav variant="site" newCount={newCount} pageUrl={pageUrl} base={`/account/site/${id}`} cardHref={`/account/site/${id}/card`} />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
