import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/admin/FormDialog";
import { rolesFor } from "@/components/admin/nav";
import { requireAdminPage } from "@/lib/auth/admin";
import { SEO_HEALTH_SELECT, seoHealth } from "@/lib/admin/seo-health";
import { linkSuggestions } from "@/lib/admin/link-suggestions";
import { connectToDatabase } from "@/lib/db";
import { allSitemapEntries, SITEMAP_CHUNK_SIZE } from "@/lib/public/sitemap";
import { publishedWebsites, searchStatuses, type Website } from "@/lib/google/index-status";
import { PROPERTY, SearchConsoleError, searchConsoleSetup, sitemapState } from "@/lib/google/search-console";
import { absUrl, ROOT_HOSTNAME } from "@/lib/site";
import type { SearchStatusDoc } from "@/models/SearchStatus";
import { DoctorProfile } from "@/models/DoctorProfile";
import { revalidateAllAction } from "./actions";
import { CheckIndexingButton, IndexingButtons, SubmitSitemapButton } from "./IndexingButtons";

export const metadata: Metadata = { title: "SEO" };

/** MediReach's property in Search Console, whose top box inspects an address ("Request indexing"). */
const CONSOLE_URL = `https://search.google.com/search-console?resource_id=${encodeURIComponent(PROPERTY)}`;

const day = (d: Date | string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** The sitemap as Google has it; also shows at once whether the connection works. */
async function GoogleSitemap() {
  try {
    const s = await sitemapState();
    if (!s) return <p className="text-sm text-clay-text">Google doesn&apos;t have the sitemap yet. Press “Send sitemap now”.</p>;
    const errors = Number(s.errors ?? 0);
    return (
      <p className={`text-sm ${errors ? "text-clay-text" : "text-leaf-text"}`}>
        Connected to Search Console.{s.lastSubmitted && ` Sitemap sent ${day(s.lastSubmitted)}.`}
        {s.lastDownloaded ? ` Google last read it ${day(s.lastDownloaded)}.` : " Google hasn't read it yet."}
        {errors > 0 && ` Google found ${errors} error${errors === 1 ? "" : "s"} in it.`}
      </p>
    );
  } catch (err) {
    return <p className="text-sm text-clay-text">{err instanceof SearchConsoleError ? err.message : "Google didn't answer in time. Reload to try again."}</p>;
  }
}

function WebsiteRow({ w, status, connected }: { w: Website; status?: SearchStatusDoc; connected: boolean }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2 font-medium text-ink">
          {w.name}
          {connected && !w.ownDomain && (
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${status?.indexed ? "bg-leaf/15 text-leaf-text" : status ? "bg-clay/15 text-clay-text" : "bg-muted text-muted-foreground"}`}>
              {status?.indexed ? "On Google" : status ? "Not yet" : "Not checked"}
            </span>
          )}
        </span>
        <span className="block break-all text-sm text-muted-foreground">{w.url.replace(/^https?:\/\//, "")}</span>
        {status && !w.ownDomain && (
          <span className="block text-xs text-muted-foreground">
            Google says: {status.coverage}. {status.lastCrawl ? `Last visited ${day(status.lastCrawl)}. ` : ""}Checked {day(status.checkedAt)}.
          </span>
        )}
      </span>
      {w.ownDomain ? (
        <span className="text-xs text-muted-foreground">Own domain: add it to Search Console separately</span>
      ) : (
        <span className="flex flex-wrap items-center gap-1">
          <IndexingButtons url={w.url} consoleUrl={CONSOLE_URL} inspectLink={connected ? status?.link : undefined} />
          {connected && <CheckIndexingButton url={w.url} />}
        </span>
      )}
    </li>
  );
}

export default async function SeoPage() {
  await requireAdminPage(rolesFor("/admin/seo"));
  await connectToDatabase();
  const [entries, websites, statuses, suggestions, published] = await Promise.all([
    allSitemapEntries().catch(() => []),
    publishedWebsites(),
    searchStatuses(),
    linkSuggestions(),
    DoctorProfile.find({ status: "published" })
      .select({ title: 1, firstName: 1, lastName: 1, displayName: 1, ...SEO_HEALTH_SELECT })
      .sort({ firstName: 1 })
      .lean(),
  ]);

  const setup = searchConsoleSetup();
  const connected = setup === "ready";
  const isOnGoogle = (w: Website) => connected && !w.ownDomain && Boolean(statuses.get(w.url)?.indexed);
  const onGoogle = websites.filter(isOnGoogle);
  const waiting = websites.filter((w) => !isOnGoogle(w)).slice(0, connected ? undefined : 15);
  const chunks = Math.max(1, Math.ceil(entries.length / SITEMAP_CHUNK_SIZE));
  const profiles = entries.filter((e) => e.url.includes("/doctor/")).length;
  const hubs = entries.length - profiles - 1;
  const health = published.map((d) => ({ d, h: seoHealth(d) }));
  const needsWork = health.filter(({ h }) => h.missing.length + h.issues > 0);
  const noindex = health.filter(({ h }) => h.noindex).length;

  const stat = (label: string, value: number | string, hint?: string) => (
    <div className="rounded-xl border border-line bg-card p-4 shadow-soft">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-display text-3xl font-semibold text-ink">{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );

  return (
    <div className="space-y-6">
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stat("URLs in sitemap", entries.length, `${chunks} file${chunks === 1 ? "" : "s"} of up to ${SITEMAP_CHUNK_SIZE.toLocaleString("en-IN")}`)}
        {stat("Doctor pages indexed", profiles, `${noindex} hidden with noindex`)}
        {stat("Hub pages", Math.max(0, hubs), "Non-empty city, specialty and area pages")}
        {stat("Pages needing work", needsWork.length, `of ${published.length} published`)}
      </section>

      <section className="space-y-3 rounded-xl border border-line bg-card p-5 shadow-soft">
        <h2 className="font-display text-lg font-semibold text-ink">Sitemaps</h2>
        <ul className="space-y-1 text-sm">
          <li>
            Index:{" "}
            <a className="font-medium text-ink underline" href={absUrl("/sitemap_index.xml")} target="_blank" rel="noopener">
              {absUrl("/sitemap_index.xml")}
            </a>
          </li>
          {Array.from({ length: chunks }, (_, i) => (
            <li key={i} className="text-muted-foreground">
              /sitemap/{i}.xml — {Math.min(SITEMAP_CHUNK_SIZE, entries.length - i * SITEMAP_CHUNK_SIZE)} URLs
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2 pt-1">
          <Button asChild variant="outline">
            <a href="https://search.google.com/search-console" target="_blank" rel="noopener">
              <ExternalLink /> Google Search Console
            </a>
          </Button>
          <ConfirmButton
            trigger={
              <Button variant="outline">
                <RefreshCw /> Refresh all public pages
              </Button>
            }
            title="Refresh every public page?"
            description="Profiles, hub pages and sitemaps are rebuilt on their next visit. Use this after bulk changes."
            confirmLabel="Refresh"
            successMessage="All public pages will refresh"
            onConfirm={async () => {
              "use server";
              return revalidateAllAction({});
            }}
          />
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-ink">Websites on Google</h2>
          {connected && (
            <span className="flex flex-wrap gap-2">
              <SubmitSitemapButton />
              <CheckIndexingButton />
            </span>
          )}
        </div>
        {connected ? (
          <Suspense fallback={<p className="text-sm text-muted-foreground">Asking Google…</p>}>
            <GoogleSitemap />
          </Suspense>
        ) : (
          <p className={`text-sm ${setup === "invalid" ? "text-clay-text" : "text-muted-foreground"}`}>
            {setup === "invalid"
              ? "GOOGLE_SERVICE_ACCOUNT_KEY isn't a service account's JSON key. Paste the whole downloaded file into Vercel, then redeploy."
              : "Connect Search Console (DEPLOY.md, section 6) to see here which websites are on Google, and to tell Google about each new one by itself."}
          </p>
        )}
        <p className="text-sm text-muted-foreground">
          Google finds new websites from the sitemap, in days to a few weeks. To ask sooner, open the website in Search Console{connected ? "" : ", paste its address in the box at the top"} and press “Request indexing” (Google allows that only there). Sign in with the Google account that has {ROOT_HOSTNAME}.
        </p>
        {waiting.length > 0 && (
          <ul className="divide-y divide-line rounded-xl border border-line bg-card shadow-soft">
            {waiting.map((w) => (
              <WebsiteRow key={w.url} w={w} status={statuses.get(w.url)} connected={connected} />
            ))}
          </ul>
        )}
        {onGoogle.length > 0 && (
          <details className="rounded-xl border border-line bg-card shadow-soft">
            <summary className="cursor-pointer px-4 py-3 font-medium text-leaf-text">
              {onGoogle.length} website{onGoogle.length === 1 ? " is" : "s are"} on Google
            </summary>
            <ul className="divide-y divide-line border-t border-line">
              {onGoogle.map((w) => (
                <WebsiteRow key={w.url} w={w} status={statuses.get(w.url)} connected />
              ))}
            </ul>
          </details>
        )}
      </section>

      {suggestions.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-ink">Doctors and clinics to link</h2>
          <p className="text-sm text-muted-foreground">Same name and city, but not linked. If they belong together, link them in the doctor&apos;s Clinics step, so a search for either one finds both websites.</p>
          <ul className="divide-y divide-line rounded-xl border border-line bg-card shadow-soft">
            {suggestions.map((s) => (
              <li key={`${s.doctor.id}-${s.site.id}`} className="flex flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3 text-sm">
                <Link href={`/admin/doctors/${s.doctor.id}`} className="font-medium text-ink hover:underline">
                  {s.doctor.name}
                </Link>
                <span aria-hidden>↔</span>
                <Link href={`/admin/establishments/${s.site.id}`} className="font-medium text-ink hover:underline">
                  {s.site.name}
                </Link>
                <span className="text-muted-foreground">{s.because === "clinic-name" ? "the doctor's clinic has this name" : "the clinic lists this doctor by name"}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-ink">Published pages missing recommended fields</h2>
        {needsWork.length === 0 ? (
          <p className="text-sm text-leaf-text">Every published page has a photo, short bio, map location and timings.</p>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line bg-card shadow-soft">
            {needsWork.map(({ d, h }) => (
              <li key={String(d._id)} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <Link href={`/admin/doctors/${d._id}`} className="font-medium text-ink hover:underline">
                  {d.displayName || `${d.title || "Dr."} ${d.firstName} ${d.lastName}`}
                </Link>
                <span className="flex flex-wrap gap-1.5 text-xs">
                  {h.issues > 0 && <span className="rounded-full bg-clay/15 px-2 py-0.5 font-semibold text-clay-text">{h.issues} compliance</span>}
                  {h.missing.map((m) => (
                    <span key={m} className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                      {m}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
