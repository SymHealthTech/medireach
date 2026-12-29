import { generateKeyPairSync } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { decodeJwt } from "jose";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const afterFns: (() => unknown)[] = [];
vi.mock("next/cache", () => ({ unstable_cache: <T>(fn: T) => fn, revalidateTag: () => {}, revalidatePath: () => {} }));
vi.mock("next/server", async (orig) => ({ ...(await orig<object>()), after: (fn: () => unknown) => void afterFns.push(fn) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {} }) }));
vi.mock("@/lib/auth/admin", async (orig) => ({ ...(await orig<object>()), requireAdminPage: async () => ({}) }));
vi.mock("@/components/admin/FormDialog", () => ({ ConfirmButton: () => null }));

const { connectToDatabase } = await import("@/lib/db");
const { DoctorProfile } = await import("@/models/DoctorProfile");
const { Establishment } = await import("@/models/Establishment");
const { SearchStatus } = await import("@/models/SearchStatus");
const sc = await import("@/lib/google/search-console");
const { checkWebsites, dueForCheck, publishedWebsites, runSearchStatusJob, searchStatuses } = await import("@/lib/google/index-status");
const { subdomainUrl } = await import("@/lib/site");

const EMAIL = "search-console@test-project.iam.gserviceaccount.com";
const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, publicKeyEncoding: { type: "spki", format: "pem" }, privateKeyEncoding: { type: "pkcs8", format: "pem" } });
const KEY = JSON.stringify({ client_email: EMAIL, private_key: privateKey });

let mongod: MongoMemoryServer;
let calls: { method: string; url: string; body?: string }[] = [];
let inspect: (url: string) => { status?: number; body: unknown };

const verdict = (v: string, coverageState: string) => ({ body: { inspectionResult: { inspectionResultLink: "https://search.google.com/search-console/inspect?id=abc", indexStatusResult: { verdict: v, coverageState } } } });

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.MONGODB_DB = "medireach_search_console_test";
  await connectToDatabase();
  const base = { status: "published", citySlug: "pune", publishedAt: new Date(), clinics: [] };
  await DoctorProfile.collection.insertMany([
    { ...base, firstName: "Amit", lastName: "Shah", slug: "a", subdomain: "amit" },
    { ...base, firstName: "Hidden", lastName: "One", slug: "h", subdomain: "hidden", seo: { noindex: true } },
    { ...base, firstName: "Own", lastName: "Domain", slug: "o", subdomain: "own", ownDomain: { name: "drown.in", status: "active", connectedAt: new Date() } },
    { ...base, firstName: "Draft", lastName: "One", slug: "d", subdomain: "draft", status: "draft" },
  ] as never[]);
  await Establishment.collection.insertOne({ ...base, kind: "clinic", name: "Zen Clinic", slug: "z", subdomain: "zen" } as never);
});

afterAll(async () => {
  vi.unstubAllGlobals();
  delete process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  process.env.GOOGLE_SERVICE_ACCOUNT_KEY = KEY;
  calls = [];
  afterFns.length = 0;
  await SearchStatus.deleteMany({});
  inspect = (url) => (url.includes("amit") ? verdict("PASS", "Submitted and indexed") : verdict("NEUTRAL", "URL is unknown to Google"));
  vi.stubGlobal("fetch", async (input: string | URL, init: RequestInit = {}) => {
    const url = String(input);
    calls.push({ method: init.method ?? "GET", url, ...(init.body ? { body: String(init.body) } : {}) });
    if (url.includes("oauth2")) return Response.json({ access_token: "tok", expires_in: 3600 });
    if (url.includes("index:inspect")) {
      const r = inspect((JSON.parse(String(init.body)) as { inspectionUrl: string }).inspectionUrl);
      return Response.json(r.body, { status: r.status ?? 200 });
    }
    return init.method === "PUT" ? new Response(null, { status: 204 }) : Response.json({ lastSubmitted: "2026-12-29T00:00:00Z", errors: "0" });
  });
});

describe("Search Console connection", () => {
  it("signs in as the service account and sends the sitemap", async () => {
    await sc.submitSitemap();
    const jwt = new URLSearchParams(calls.find((c) => c.url.includes("oauth2"))!.body).get("assertion")!;
    expect(decodeJwt(jwt)).toMatchObject({ iss: EMAIL, scope: "https://www.googleapis.com/auth/webmasters" });
    expect(calls.at(-1)).toMatchObject({ method: "PUT", url: `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(sc.PROPERTY)}/sitemaps/${encodeURIComponent(sc.SITEMAP_URL)}` });
  });

  it("does nothing without a key, and accepts base64", async () => {
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY = "";
    sc.announceNewWebsite();
    expect(afterFns).toHaveLength(0);
    expect(await runSearchStatusJob()).toBeNull();
    expect(calls).toHaveLength(0);
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY = "nonsense";
    expect(sc.searchConsoleSetup()).toBe("invalid");
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY = Buffer.from(KEY).toString("base64");
    expect(sc.searchConsoleSetup()).toBe("ready");
  });

  it("sends the sitemap after a publish, and a failure there never reaches the publish", async () => {
    sc.announceNewWebsite();
    vi.stubGlobal("fetch", async () => Response.json({ error: { message: "nope" } }, { status: 500 }));
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(afterFns[0]!()).resolves.toBeUndefined();
    quiet.mockRestore();
  });

  it("checks published, indexable websites on MediReach's own addresses only", async () => {
    expect((await publishedWebsites()).map((w) => w.name).sort()).toEqual(["Dr. Amit Shah", "Dr. Own Domain", "Zen Clinic"]);
    expect(await checkWebsites()).toEqual({ checked: 2, onGoogle: 1, left: 0 });
    const s = await searchStatuses();
    expect(s.get(subdomainUrl("amit"))).toMatchObject({ indexed: true });
    expect(s.get(subdomainUrl("zen"))).toMatchObject({ indexed: false, coverage: "URL is unknown to Google", link: expect.stringContaining("https://search.google.com/") });
    // Just checked: nothing is due, except when asked for one.
    expect((await checkWebsites()).checked).toBe(0);
    expect((await checkWebsites(subdomainUrl("zen"))).checked).toBe(1);
  });

  it("checks new websites first and leaves indexed ones for two weeks", () => {
    const now = Date.now();
    const w = (url: string) => ({ name: url, url, ownDomain: false });
    const at = (indexed: boolean, days: number) => ({ _id: "", indexed, coverage: "", checkedAt: new Date(now - days * 86_400_000) });
    const statuses = new Map([["ok", at(true, 5)], ["ok-old", at(true, 20)], ["no", at(false, 1)], ["no-old", at(false, 3)]]);
    expect(dueForCheck(["ok", "ok-old", "no", "no-old", "new"].map(w), statuses, 1000, now).map((x) => x.url)).toEqual(["new", "no-old", "no", "ok-old"]);
  });

  it("stops at a setup problem, says how to fix it, and forgets removed websites", async () => {
    await SearchStatus.create({ _id: "https://gone.example", indexed: true, coverage: "x", checkedAt: new Date() });
    inspect = () => ({ status: 403, body: { error: { message: "User does not have sufficient permission" } } });
    const r = (await runSearchStatusJob())!;
    expect(r.checked).toBe(0);
    expect(r.error).toContain(`add ${EMAIL} as a Full user`);
    expect(await SearchStatus.countDocuments()).toBe(0);
  });

  it("shows on Admin → SEO which websites are on Google, never the key", async () => {
    await checkWebsites();
    const { default: SeoPage } = await import("@/app/admin/(dash)/seo/page");
    const html = renderToStaticMarkup(await SeoPage());
    for (const s of ["1 website is on Google", "URL is unknown to Google", "Not yet", "Open in Search Console", "Check all now"]) expect(html).toContain(s);
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY = "";
    const off = renderToStaticMarkup(await SeoPage());
    expect(off).toContain("Connect Search Console");
    expect(off).toContain("Copy and open Search Console");
    expect(html).not.toContain("PRIVATE KEY");
  });
});
