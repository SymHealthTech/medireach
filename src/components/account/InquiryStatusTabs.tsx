import Link from "next/link";
import { cn } from "@/lib/cn";
import { INQUIRY_STATUS_LABEL, INQUIRY_STATUSES, type InquiryStatus } from "@/lib/inquiries";

/** "All · New · Contacted · …" filter pills with counts, for an appointment-requests page at `base`. */
export function InquiryStatusTabs({ base, active, count }: { base: string; active?: InquiryStatus; count: (s?: InquiryStatus) => number }) {
  const tabs: { key?: InquiryStatus; label: string }[] = [{ label: "All" }, ...INQUIRY_STATUSES.map((s) => ({ key: s, label: INQUIRY_STATUS_LABEL[s] }))];
  return (
    <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
      {tabs.map((t) => (
        <Link
          key={t.label}
          href={t.key ? `${base}?status=${t.key}` : base}
          aria-current={active === t.key ? "page" : undefined}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition",
            active === t.key ? "bg-ink text-paper ring-ink" : "bg-surface text-ink ring-line hover:ring-ink/30",
          )}
        >
          {t.label}
          <span className={cn("rounded-full px-1.5 text-xs", active === t.key ? "bg-paper/20" : "bg-mist")}>{count(t.key)}</span>
        </Link>
      ))}
    </nav>
  );
}

/** `?status=` → a known status, else undefined ("All"). */
export function statusFilter(status?: string): InquiryStatus | undefined {
  return (INQUIRY_STATUSES as readonly string[]).includes(status ?? "") ? (status as InquiryStatus) : undefined;
}
