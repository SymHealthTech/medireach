import "server-only";
import { inspectUrl, searchConsoleSetup, SearchConsoleError } from "@/lib/google/search-console";
import { PUBLISHED_LIVE } from "@/lib/public/data";
import { liveDomain, websiteUrl } from "@/lib/site";
import { DoctorProfile } from "@/models/DoctorProfile";
import { Establishment } from "@/models/Establishment";
import { SearchStatus, type SearchStatusDoc } from "@/models/SearchStatus";

/** Which published websites are on Google, for Admin → SEO. */

export interface Website {
  name: string;
  url: string;
  publishedAt?: Date;
  /** On its own domain, which is outside MediReach's Search Console property. */
  ownDomain: boolean;
}

/** Every website Google may list, newest first. */
export async function publishedWebsites(): Promise<Website[]> {
  const fields = { citySlug: 1, slug: 1, subdomain: 1, ownDomain: 1, publishedAt: 1 } as const;
  const filter = { ...PUBLISHED_LIVE, "seo.noindex": { $ne: true } };
  const [doctors, sites] = await Promise.all([
    DoctorProfile.find(filter).select({ ...fields, title: 1, firstName: 1, lastName: 1, displayName: 1 }).lean(),
    Establishment.find(filter).select({ ...fields, kind: 1, name: 1 }).lean(),
  ]);
  const website = (kind: "doctor" | "clinic" | "hospital", name: string, d: (typeof doctors)[number] | (typeof sites)[number]): Website => ({
    name,
    url: websiteUrl({ kind, citySlug: d.citySlug!, slug: d.slug!, subdomain: d.subdomain, ownDomain: d.ownDomain }),
    ...(d.publishedAt ? { publishedAt: d.publishedAt } : {}),
    ownDomain: Boolean(liveDomain(d.ownDomain)),
  });
  return [
    ...doctors.map((d) => website("doctor", d.displayName || `${d.title || "Dr."} ${d.firstName} ${d.lastName}`, d)),
    ...sites.map((s) => website(s.kind, s.name, s)),
  ].sort((a, b) => Number(b.publishedAt ?? 0) - Number(a.publishedAt ?? 0));
}

export async function searchStatuses(): Promise<Map<string, SearchStatusDoc>> {
  return new Map((await SearchStatus.find().lean()).map((s) => [s._id, s]));
}

const DAY_MS = 86_400_000;
/** A website that is on Google is looked at again after this long. */
const INDEXED_RECHECK_MS = 14 * DAY_MS;
const PARALLEL = 5;

/** What to check: never checked first, then those not on Google, then old good news; the longest unchecked first. */
export function dueForCheck(websites: Website[], statuses: Map<string, SearchStatusDoc>, minAgeMs: number, now = Date.now()): Website[] {
  const age = (w: Website) => now - Number(statuses.get(w.url)?.checkedAt ?? 0);
  const rank = (w: Website) => {
    const s = statuses.get(w.url);
    return !s ? 0 : s.indexed ? 2 : 1;
  };
  return websites
    .filter((w) => !w.ownDomain && age(w) >= (rank(w) === 2 ? Math.max(minAgeMs, INDEXED_RECHECK_MS) : minAgeMs))
    .sort((a, b) => rank(a) - rank(b) || age(b) - age(a));
}

export interface CheckResult {
  checked: number;
  onGoogle: number;
  /** Websites still waiting for a check. */
  left: number;
  /** Why it stopped, or why some failed. */
  error?: string;
}

/** Ask Google about these websites, a few at a time, until the time is up. */
async function check(websites: Website[], budgetMs: number): Promise<CheckResult> {
  const until = Date.now() + budgetMs;
  const queue = [...websites];
  const out: CheckResult = { checked: 0, onGoogle: 0, left: 0 };
  let stop = false;
  const worker = async () => {
    while (!stop && Date.now() < until) {
      const w = queue.shift();
      if (!w) return;
      try {
        const r = await inspectUrl(w.url.endsWith("/") ? w.url : `${w.url}/`);
        await SearchStatus.replaceOne({ _id: w.url }, { ...r, checkedAt: new Date() }, { upsert: true });
        out.checked++;
        if (r.indexed) out.onGoogle++;
      } catch (err) {
        out.error = err instanceof SearchConsoleError ? err.message : "Google didn't answer in time. Try again.";
        if (!(err instanceof SearchConsoleError)) console.error("[search-console] check failed", w.url, err);
        // The key, access or daily limit: the rest would fail too.
        if (err instanceof SearchConsoleError && err.setup) stop = true;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(PARALLEL, queue.length) }, worker));
  out.left = queue.length;
  return out;
}

/** "Check all" on Admin → SEO; anything checked in the last 10 minutes is skipped. */
export async function checkWebsites(url?: string): Promise<CheckResult> {
  const websites = await publishedWebsites();
  if (url) return check(websites.filter((w) => w.url === url && !w.ownDomain), 20_000);
  return check(dueForCheck(websites, await searchStatuses(), 10 * 60_000), 40_000);
}

/** The daily check (part of /api/cron/renewals). Null when Search Console isn't connected. */
export async function runSearchStatusJob(): Promise<CheckResult | null> {
  if (searchConsoleSetup() !== "ready") return null;
  const websites = await publishedWebsites();
  // Taken down, renamed or moved to its own domain.
  await SearchStatus.deleteMany({ _id: { $nin: websites.filter((w) => !w.ownDomain).map((w) => w.url) } });
  return check(dueForCheck(websites, await searchStatuses(), DAY_MS / 2), 20_000);
}
