import type { DashNavGroup, DashNavItem } from "@/components/dashboard/DashboardShell";

/**
 * Sidebar groups for the owner dashboards (plain module, used by the server
 * layouts). `base` is /account (a doctor) or /account/site/{id}.
 */
export function ownerNav(opts: {
  base: string;
  kind: "doctor" | "site";
  newRequests: number;
  waiting: number;
  cardHref?: string;
  others: { href: string; label: string }[];
}): DashNavGroup[] {
  const { base } = opts;
  const groups: DashNavGroup[] = [
    {
      label: "Practice",
      items: [
        { href: base, label: "Overview", short: "Home", icon: "overview", exact: true, tab: true },
        { href: `${base}/appointments`, label: "Appointments", short: "Queue", icon: "queue", tab: true, ...(opts.waiting ? { badge: opts.waiting } : {}) },
        { href: `${base}/patients`, label: "Patients", icon: "patients", tab: true },
        { href: `${base}/transactions`, label: "Transactions", short: "Money", icon: "money", tab: true },
      ],
    },
    {
      label: "Website",
      items: [
        { href: `${base}/inquiries`, label: "Appointment requests", short: "Requests", icon: "requests", ...(opts.newRequests ? { badge: opts.newRequests } : {}) },
        opts.kind === "doctor" ? { href: `${base}/profile`, label: "Edit website", icon: "website" } : { href: `${base}/website`, label: "Edit website", icon: "site" },
        ...(opts.kind === "doctor" ? [{ href: `${base}/health-tips`, label: "Health tips", icon: "tips" } satisfies DashNavItem] : []),
        { href: opts.cardHref ?? `${base}/card`, label: "Visiting card", icon: "card" },
      ],
    },
    {
      label: "Manage",
      items: [
        { href: `${base}/staff`, label: "Receptionists", icon: "staff" },
        { href: `${base}/settings`, label: "Settings", icon: "settings" },
      ],
    },
  ];
  if (opts.others.length) groups.push({ label: "My other dashboards", items: opts.others.map((o) => ({ href: o.href, label: o.label, icon: "sites" as const, exact: true })) });
  return groups;
}
