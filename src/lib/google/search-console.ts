import "server-only";
import { importPKCS8, SignJWT } from "jose";
import { after } from "next/server";
import { optionalEnv } from "@/lib/env";
import { absUrl, ROOT_HOSTNAME } from "@/lib/site";

/**
 * The Search Console calls the dashboard makes, as a Google service account:
 * tell Google the sitemap changed, read the sitemap's state, and read whether
 * a website is on Google.
 *
 * Asking Google to index one page isn't possible from here: Google offers
 * that only inside Search Console (its Indexing API is for job posts and
 * live-stream videos), so Admin → SEO links there.
 *
 * Needs GOOGLE_SERVICE_ACCOUNT_KEY (the account's JSON key, as downloaded or
 * base64), and the account's email added to the property as a Full user
 * (DEPLOY.md §6). Without it everything else works as before.
 */

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/webmasters";
const TIMEOUT_MS = 15_000;

/** The Domain property: medireach.co.in and every subdomain. */
export const PROPERTY = `sc-domain:${ROOT_HOSTNAME}`;
export const SITEMAP_URL = absUrl("/sitemap_index.xml");

interface ServiceAccount {
  email: string;
  key: string;
}

function account(): ServiceAccount | null {
  const raw = optionalEnv("GOOGLE_SERVICE_ACCOUNT_KEY").trim();
  if (!raw) return null;
  try {
    const json = JSON.parse(raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8")) as { client_email?: string; private_key?: string };
    if (json.client_email && json.private_key) return { email: json.client_email, key: json.private_key };
  } catch {
    // Reported below, never with the value itself.
  }
  return null;
}

/** "missing": not set up. "invalid": set, but not a service account's JSON key. */
export function searchConsoleSetup(): "ready" | "missing" | "invalid" {
  if (!optionalEnv("GOOGLE_SERVICE_ACCOUNT_KEY").trim()) return "missing";
  return account() ? "ready" : "invalid";
}

/** A failure with a message for the dashboard. `setup`: every other call would fail the same way. */
export class SearchConsoleError extends Error {
  constructor(
    message: string,
    public readonly setup: boolean,
  ) {
    super(message);
    this.name = "SearchConsoleError";
  }
}

let token: { value: string; email: string; until: number } | null = null;

async function accessToken(a: ServiceAccount): Promise<string> {
  if (token && token.email === a.email && token.until > Date.now()) return token.value;
  let assertion: string;
  try {
    assertion = await new SignJWT({ scope: SCOPE })
      .setProtectedHeader({ alg: "RS256", typ: "JWT" })
      .setIssuer(a.email)
      .setAudience(TOKEN_URL)
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(await importPKCS8(a.key, "RS256"));
  } catch {
    throw new SearchConsoleError("The Google key in GOOGLE_SERVICE_ACCOUNT_KEY is damaged. Paste the whole JSON file again.", true);
  }
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number };
  if (!res.ok || !data.access_token) {
    if (res.status >= 500) throw new SearchConsoleError("Google isn't answering right now. Try again later.", false);
    throw new SearchConsoleError("Google refused the key in GOOGLE_SERVICE_ACCOUNT_KEY. It may have been deleted: create a new one.", true);
  }
  token = { value: data.access_token, email: a.email, until: Date.now() + ((data.expires_in ?? 3600) - 120) * 1000 };
  return token.value;
}

/** The parsed answer, or null on 404 (nothing there). */
async function call<T>(method: "GET" | "PUT" | "POST", url: string, body?: unknown): Promise<T | null> {
  const a = account();
  if (!a) throw new SearchConsoleError("Google Search Console isn't connected.", true);
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${await accessToken(a)}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.status === 404) return null;
  const data = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } };
  if (res.ok) return data;
  const message = data.error?.message ?? "";
  if (res.status === 401) token = null;
  if (res.status === 403 && /has not been used|is disabled|not enabled/i.test(message)) {
    throw new SearchConsoleError("Turn on “Google Search Console API” in the Google Cloud project, then wait a few minutes.", true);
  }
  if (res.status === 401 || res.status === 403) {
    throw new SearchConsoleError(`Google says no access. In Search Console → Settings → Users and permissions, add ${a.email} as a Full user.`, true);
  }
  if (res.status === 429) throw new SearchConsoleError("Google's daily limit for checks is used up. Try again tomorrow.", true);
  throw new SearchConsoleError(`Google answered ${res.status}${message ? `: ${message}` : ""}`, false);
}

const enc = encodeURIComponent;
const sitemapEndpoint = () => `https://www.googleapis.com/webmasters/v3/sites/${enc(PROPERTY)}/sitemaps/${enc(SITEMAP_URL)}`;

/** Ask Google to read the sitemap again. */
export async function submitSitemap(): Promise<void> {
  await call("PUT", sitemapEndpoint());
}

export interface SitemapState {
  lastSubmitted?: string;
  lastDownloaded?: string;
  isPending?: boolean;
  errors?: string | number;
  warnings?: string | number;
}

/** The sitemap as Google has it; null when it was never submitted. */
export const sitemapState = () => call<SitemapState>("GET", sitemapEndpoint());

export interface Inspection {
  /** Whether the page is on Google. */
  indexed: boolean;
  /** Google's own words, e.g. "URL is unknown to Google". */
  coverage: string;
  lastCrawl?: Date;
  /** This page's inspection in Search Console, where "Request indexing" is. */
  link?: string;
}

export async function inspectUrl(url: string): Promise<Inspection> {
  const data = await call<{ inspectionResult?: { inspectionResultLink?: string; indexStatusResult?: { verdict?: string; coverageState?: string; lastCrawlTime?: string } } }>(
    "POST",
    "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
    { inspectionUrl: url, siteUrl: PROPERTY },
  );
  const r = data?.inspectionResult;
  if (!r?.indexStatusResult) throw new SearchConsoleError("Google gave no answer for this website.", false);
  const { verdict, coverageState, lastCrawlTime } = r.indexStatusResult;
  // Only ever a link to Google goes into the dashboard.
  const link = r.inspectionResultLink?.startsWith("https://search.google.com/") ? r.inspectionResultLink : undefined;
  return {
    indexed: verdict === "PASS",
    coverage: coverageState ?? "Unknown",
    ...(lastCrawlTime ? { lastCrawl: new Date(lastCrawlTime) } : {}),
    ...(link ? { link } : {}),
  };
}

/** A website went live: tell Google, after the answer is sent. Never fails the publish. */
export function announceNewWebsite(): void {
  if (searchConsoleSetup() !== "ready") return;
  after(() => submitSitemap().catch((err) => console.error("[search-console] sitemap not submitted:", err instanceof Error ? err.message : err)));
}
