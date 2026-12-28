import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

// The data module caches with Next's unstable_cache; outside Next, run the query directly.
vi.mock("next/cache", () => ({ unstable_cache: <T>(fn: T) => fn, revalidateTag: () => {}, revalidatePath: () => {} }));

const { connectToDatabase } = await import("@/lib/db");
const { seedMasters } = await import("@/lib/seed/masters");
const shared = await import("@/lib/domains/shared");
const { checkOwnDomain } = await import("@/lib/domains/server");
const { sectionSchemas, emptyDoctorForm, sectionPayload } = await import("@/lib/doctors/form");
const { applySection, docToForm } = await import("@/lib/doctors/server");
const { getPublishedDoctor, getRouteByDomain, getRouteBySubdomain } = await import("@/lib/public/data");
const { domainUrl, liveDomain, subdomainUrl, websiteUrl, SITE_URL } = await import("@/lib/site");
const { middleware } = await import("@/middleware");
const { NextRequest } = await import("next/server");
const { DoctorProfile } = await import("@/models/DoctorProfile");
const { Establishment } = await import("@/models/Establishment");
type CurrentAdmin = import("@/lib/auth/admin").CurrentAdmin;

let mongod: MongoMemoryServer;
const admin: CurrentAdmin = { id: "507f1f77bcf86cd799439011", name: "Test Admin", email: "a@example.com", role: "superadmin" };

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.MONGODB_DB = "medireach_own_domain_test";
  await connectToDatabase();
  await seedMasters();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Promise.all([DoctorProfile.deleteMany({}), Establishment.deleteMany({})]);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const live = (extra: Record<string, unknown> = {}) =>
  DoctorProfile.create({ firstName: "Amit", lastName: "Shah", status: "published", citySlug: "pune", slug: "dr-amit-shah-dentist", subdomain: "dramitshah", ...extra });

describe("own domain helpers", () => {
  it("normalizes and validates what the admin types", () => {
    expect(shared.normalizeDomain("  https://WWW.DrShah.in/about?x=1 ")).toBe("www.drshah.in");
    expect(shared.normalizeDomain("drshah.in.")).toBe("drshah.in");
    expect(shared.ownDomainError("drshah.in")).toBeNull();
    expect(shared.ownDomainError("clinic.drshah.co.in")).toBeNull();
    expect(shared.ownDomainError("xn--drsh-6qa.in")).toBeNull();
    expect(shared.ownDomainError("drshah")).toMatch(/drshah\.in/);
    expect(shared.ownDomainError("1.2.3.4")).toMatch(/drshah\.in/);
    expect(shared.ownDomainError("amit.medireach.co.in")).toMatch(/MediReach/);
    expect(shared.ownDomainError("medireach.co.in")).toMatch(/MediReach/);
    expect(shared.ownDomainError("myapp.vercel.app")).not.toBeNull();
  });

  it("knows apex domains, the www twin and the DNS records", () => {
    expect(shared.apexOf("clinic.drshah.co.in")).toBe("drshah.co.in");
    expect(shared.isApexDomain("drshah.co.in")).toBe(true);
    expect(shared.isApexDomain("clinic.drshah.in")).toBe(false);
    expect(shared.wwwPartner("drshah.in")).toBe("www.drshah.in");
    expect(shared.wwwPartner("www.drshah.co.in")).toBe("drshah.co.in");
    expect(shared.wwwPartner("clinic.drshah.in")).toBeNull();
    expect(shared.defaultDnsRecords("www.drshah.in")).toEqual([
      { type: "A", name: "@", value: "76.76.21.21" },
      { type: "CNAME", name: "www", value: "cname.vercel-dns.com" },
    ]);
    expect(shared.defaultDnsRecords("clinic.drshah.co.in", { cname: "abc.vercel-dns-017.com" })).toEqual([{ type: "CNAME", name: "clinic", value: "abc.vercel-dns-017.com" }]);
  });

  it("tells our hosts from someone's own domain", () => {
    // Tests run with the default SITE_URL (localhost).
    expect(shared.hostKind("localhost")).toBe("apex");
    expect(shared.hostKind("amit.localhost")).toBe("subdomain");
    expect(shared.hostKind("a.b.localhost")).toBe("platform");
    expect(shared.hostKind("127.0.0.1")).toBe("platform");
    expect(shared.hostKind("medireach-git-x.vercel.app")).toBe("platform");
    expect(shared.hostKind("drshah.in")).toBe("custom");
  });

  it("uses the domain as the website address only when active and connected", () => {
    const route = { kind: "doctor" as const, citySlug: "pune", slug: "dr-amit-shah-dentist", subdomain: "dramitshah" };
    expect(websiteUrl({ ...route, ownDomain: { name: "drshah.in", status: "requested" } })).toBe(subdomainUrl("dramitshah"));
    expect(websiteUrl({ ...route, ownDomain: { name: "drshah.in", status: "active" } })).toBe(subdomainUrl("dramitshah"));
    expect(websiteUrl({ ...route, ownDomain: { name: "drshah.in", status: "expired", connectedAt: new Date() } })).toBe(subdomainUrl("dramitshah"));
    expect(websiteUrl({ ...route, ownDomain: { name: "drshah.in", status: "active", connectedAt: new Date() } })).toBe(domainUrl("drshah.in"));
    expect(liveDomain(null)).toBeUndefined();
  });
});

describe("saving the own domain (Business step)", () => {
  async function saveBusiness(doc: InstanceType<typeof DoctorProfile>, ownDomain: ReturnType<typeof emptyDoctorForm>["ownDomain"]) {
    const f = { ...emptyDoctorForm(), firstName: doc.firstName, lastName: doc.lastName, ownDomain };
    const parsed = sectionSchemas.business.parse(sectionPayload("business", f));
    await applySection(doc, "business", parsed as never, admin);
    await doc.save();
  }

  it("keeps the connection for the same domain and drops it for a new one", async () => {
    const doc = await live({ ownDomain: { name: "drshah.in", status: "active", connectedAt: new Date("2026-11-01"), check: { state: "connected", message: "ok", at: new Date(), records: [] } } });
    await saveBusiness(doc, { name: "DrShah.in", status: "active", cost: 900, renewalDate: "" });
    expect(doc.ownDomain).toMatchObject({ name: "drshah.in", cost: 900, connectedAt: new Date("2026-11-01") });
    expect(docToForm(doc.toObject()).ownDomain).toMatchObject({ connectedAt: "2026-11-01T00:00:00.000Z", check: { state: "connected" } });

    await saveBusiness(doc, { name: "https://amitshah.in/", status: "active", cost: 900, renewalDate: "" });
    expect(doc.ownDomain?.name).toBe("amitshah.in");
    expect(doc.ownDomain?.connectedAt).toBeUndefined();
    expect(doc.ownDomain?.check).toBeUndefined();

    await saveBusiness(doc, { name: "", status: "requested", cost: undefined, renewalDate: "" });
    expect(doc.ownDomain).toBeUndefined();
  });

  it("refuses a domain (or its www twin) that another website has", async () => {
    await Establishment.create({ kind: "clinic", plan: "clinic", name: "Shree", ownDomain: { name: "shreeclinic.in", status: "requested" } });
    const doc = await live();
    await expect(saveBusiness(doc, { name: "www.shreeclinic.in", status: "requested", cost: undefined, renewalDate: "" })).rejects.toThrow(/another website/);
    expect(() => sectionSchemas.business.parse(sectionPayload("business", { ...emptyDoctorForm(), ownDomain: { name: "x.medireach.co.in", status: "requested", cost: undefined, renewalDate: "" } }))).toThrow(/MediReach/);
  });
});

describe("public data with an own domain", () => {
  it("moves the website, share and card links to a live domain; the subdomain lookup then points there", async () => {
    await live({ ownDomain: { name: "drshah.in", status: "active", connectedAt: new Date() } });
    const d = (await getPublishedDoctor("pune", "dr-amit-shah-dentist"))!;
    expect(d).toMatchObject({ domain: "drshah.in", websiteUrl: domainUrl("drshah.in"), shareUrl: domainUrl("drshah.in"), cardUrl: `${domainUrl("drshah.in")}/card` });
    expect(await getRouteBySubdomain("dramitshah")).toMatchObject({ kind: "doctor", domain: "drshah.in" });
  });

  it("serves a requested domain (not yet the address), its www twin, and sends an expired one back to the subdomain", async () => {
    const doc = await live({ ownDomain: { name: "drshah.in", status: "requested" } });
    const d = (await getPublishedDoctor("pune", "dr-amit-shah-dentist"))!;
    expect(d.domain).toBeUndefined();
    expect(d.websiteUrl).toBe(subdomainUrl("dramitshah"));
    expect(await getRouteBySubdomain("dramitshah")).not.toHaveProperty("domain");

    expect(await getRouteByDomain("drshah.in")).toMatchObject({ kind: "doctor", citySlug: "pune", slug: "dr-amit-shah-dentist", domain: "drshah.in", subdomain: "dramitshah", expired: false, live: false });
    expect(await getRouteByDomain("www.drshah.in")).toMatchObject({ domain: "drshah.in" });
    expect(await getRouteByDomain("other.in")).toBeNull();

    await DoctorProfile.updateOne({ _id: doc._id }, { $set: { "ownDomain.status": "expired" } });
    expect(await getRouteByDomain("drshah.in")).toMatchObject({ expired: true, fallbackUrl: subdomainUrl("dramitshah") });

    await DoctorProfile.updateOne({ _id: doc._id }, { $set: { status: "draft" } });
    expect(await getRouteByDomain("drshah.in")).toBeNull();
  });
});

describe("connection check", () => {
  const route = { kind: "doctor" as const, citySlug: "pune", slug: "dr-amit-shah-dentist" };
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

  it("is connected when the domain answers with this site", async () => {
    const fetchMock = vi.fn(async () => json(route));
    vi.stubGlobal("fetch", fetchMock);
    const check = await checkOwnDomain("drshah.in", route);
    expect(check.state).toBe("connected");
    expect(fetchMock).toHaveBeenCalledWith(`${domainUrl("drshah.in")}${shared.DOMAIN_PING_PATH}`, expect.anything());
    expect(check.records.map((r) => r.type)).toEqual(["A", "CNAME"]);
  });

  it("reports another site, an unreachable domain, and an unpublished website", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({ ...route, slug: "someone-else" })));
    expect((await checkOwnDomain("drshah.in", route)).state).toBe("error");

    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("fetch failed", { cause: { code: "ENOTFOUND" } }))));
    const pending = await checkOwnDomain("drshah.in", route);
    expect(pending.state).toBe("pending");
    expect(pending.message).toMatch(/Add the domain in Vercel/);
    expect(pending.message).toMatch(/ENOTFOUND/);

    expect((await checkOwnDomain("drshah.in", null)).message).toMatch(/Publish the website first/);
  });

  it("adds the domain and www to Vercel and shows its ownership record and recommended targets", async () => {
    vi.stubEnv("VERCEL_API_TOKEN", "t");
    vi.stubEnv("VERCEL_PROJECT_ID", "prj_1");
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL, init?: RequestInit) => {
        const url = String(input);
        calls.push(`${init?.method ?? "GET"} ${url.replace(/\?.*$/, "")}`);
        if (url.startsWith("https://api.vercel.com/v9/projects/prj_1/domains/") && !url.includes("/verify") && (init?.method ?? "GET") === "GET") return json({ error: { code: "not_found" } }, 404);
        const unverified = { name: "drshah.in", verified: false, verification: [{ type: "TXT", domain: "_vercel.drshah.in", value: "vc-domain-verify=drshah.in,abc" }] };
        if (url.startsWith("https://api.vercel.com/v10/projects/prj_1/domains")) return json(unverified);
        if (url.includes("/verify")) return json(unverified);
        if (url.startsWith("https://api.vercel.com/v6/domains/drshah.in/config")) return json({ misconfigured: true, recommendedIPv4: [{ rank: 1, value: ["216.198.79.1"] }], recommendedCNAME: [{ rank: 1, value: "abc.vercel-dns-017.com." }] });
        throw new TypeError("fetch failed", { cause: { code: "ENOTFOUND" } });
      }),
    );
    const check = await checkOwnDomain("drshah.in", route);
    expect(calls).toContain("POST https://api.vercel.com/v10/projects/prj_1/domains");
    expect(calls.filter((c) => c === "POST https://api.vercel.com/v10/projects/prj_1/domains")).toHaveLength(2); // drshah.in and www
    expect(check.state).toBe("pending");
    expect(check.message).toMatch(/TXT record/);
    expect(check.records).toEqual([
      { type: "A", name: "@", value: "216.198.79.1" },
      { type: "CNAME", name: "www", value: "abc.vercel-dns-017.com" },
      { type: "TXT", name: "_vercel", value: "vc-domain-verify=drshah.in,abc" },
    ]);
  });
});

describe("middleware on own domains", () => {
  const request = (host: string, path = "/") => new NextRequest(`http://${host}${path}`, { headers: { host } });
  const lookups = (byUrl: Record<string, unknown>) =>
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL) => {
        const body = byUrl[String(input)];
        return body ? new Response(JSON.stringify(body), { status: 200 }) : new Response("{}", { status: 404 });
      }),
    );
  const site = { kind: "doctor", citySlug: "pune", slug: "dr-amit-shah-dentist", domain: "drshah.in", subdomain: "dramitshah", expired: false, live: true, fallbackUrl: subdomainUrl("dramitshah") };
  const domainApi = (host: string) => `${SITE_URL}/api/public/domain/${host}`;

  it("serves the website, card and sitemap on the domain", async () => {
    lookups({ [domainApi("drshah.in")]: site });
    const home = await middleware(request("drshah.in"));
    expect(home.headers.get("x-middleware-rewrite")).toMatch(/\/pune\/doctor\/dr-amit-shah-dentist\/website$/);
    expect((await middleware(request("drshah.in", "/card"))).headers.get("x-middleware-rewrite")).toMatch(/\/pune\/doctor\/dr-amit-shah-dentist\/card$/);
    // The card page's Download PDF link is relative (card/phone.pdf), so the files are served on the domain too.
    expect((await middleware(request("drshah.in", "/card/phone.pdf"))).headers.get("x-middleware-rewrite")).toMatch(/\/pune\/doctor\/dr-amit-shah-dentist\/card\/phone\.pdf$/);
    expect((await middleware(request("drshah.in", "/card/other.pdf"))).status).toBe(308);
    expect((await middleware(request("drshah.in", "/sitemap.xml"))).headers.get("x-middleware-rewrite")).toMatch(/\/website-sitemap\/dramitshah$/);
    expect((await middleware(request("drshah.in", "/admin"))).headers.get("x-middleware-rewrite")).toMatch(/__not-found$/);
    // Its clinic pages are its own; a doctor's website has no /doctors pages (that is MediReach's directory).
    expect((await middleware(request("drshah.in", "/clinics/shah-clinic"))).headers.get("x-middleware-rewrite")).toMatch(/\/pune\/doctor\/dr-amit-shah-dentist\/website\/clinics\/shah-clinic$/);
    expect((await middleware(request("drshah.in", "/doctors"))).status).toBe(308);
    // The internal address of those pages is never served on MediReach itself.
    expect((await middleware(request("localhost", "/pune/doctor/dr-amit-shah-dentist/website/clinics/shah-clinic"))).headers.get("x-middleware-rewrite")).toMatch(/__not-found$/);
    const ping = await middleware(request("drshah.in", shared.DOMAIN_PING_PATH));
    expect(await ping.json()).toEqual({ kind: "doctor", citySlug: "pune", slug: "dr-amit-shah-dentist" });
  });

  it("redirects the www twin, an expired domain, and a subdomain whose domain is live", async () => {
    lookups({
      [domainApi("www.drshah2.in")]: { ...site, domain: "drshah2.in" },
      [domainApi("drshah3.in")]: { ...site, domain: "drshah3.in", expired: true },
      [`${SITE_URL}/api/public/subdomain/dramitshah`]: { kind: "doctor", citySlug: "pune", slug: "dr-amit-shah-dentist", domain: "drshah4.in" },
    });
    const twin = await middleware(request("www.drshah2.in", "/card"));
    expect(twin.status).toBe(308);
    expect(twin.headers.get("location")).toBe(`${domainUrl("drshah2.in")}/card`);
    expect(twin.headers.get("cache-control")).toBe("public, max-age=3600");

    const expired = await middleware(request("drshah3.in", "/card"));
    expect(expired.status).toBe(307);
    expect(expired.headers.get("location")).toBe(`${subdomainUrl("dramitshah")}/card`);

    const sub = await middleware(request("dramitshah.localhost"));
    expect(sub.status).toBe(308);
    expect(sub.headers.get("location")).toBe(`${domainUrl("drshah4.in")}/`);
  });

  it("does not list a domain that isn't live in its sitemap, and treats unknown hosts like the apex", async () => {
    lookups({ [domainApi("drshah5.in")]: { ...site, domain: "drshah5.in", live: false } });
    expect((await middleware(request("drshah5.in", "/sitemap.xml"))).headers.get("x-middleware-rewrite")).toMatch(/__not-found$/);
    const unknown = await middleware(request("unknown-host.in", "/pricing"));
    expect(unknown.headers.get("x-middleware-next")).toBe("1");
  });
});
