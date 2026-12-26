import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

/**
 * One edit re-renders only the pages that show the edited data: the site's
 * own pages and the sites linked to it, never every site. (At thousands of
 * sites a global refresh after each autosave would keep every page
 * re-rendering, which is the CPU that paused the Vercel account in Dec 2026.)
 */

const tags: string[] = [];
const cachedWith: { key: string[]; tags: string[]; revalidate?: number | false }[] = [];
vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...a: never[]) => unknown>(fn: T, key: string[], opts: { tags?: string[]; revalidate?: number | false }) => {
    cachedWith.push({ key, tags: opts.tags ?? [], revalidate: opts.revalidate });
    return fn;
  },
  revalidateTag: (t: string) => void tags.push(t),
  revalidatePath: () => {},
}));

let mongod: MongoMemoryServer;
const { connectToDatabase } = await import("@/lib/db");
const { revalidateDoctorPages, revalidateEstablishmentPages } = await import("@/lib/public/revalidate");
const { syncEstablishmentDoctors } = await import("@/lib/establishments/links");
const { getPublishedDoctor, prerenderRoutes, PRERENDER_LIMIT, WEEK } = await import("@/lib/public/data");
const { getPublishedEstablishment } = await import("@/lib/public/establishments");
const { DoctorProfile } = await import("@/models/DoctorProfile");
const { Establishment } = await import("@/models/Establishment");

const ids = { amit: new mongoose.Types.ObjectId(), neha: new mongoose.Types.ObjectId(), zen: new mongoose.Types.ObjectId(), care: new mongoose.Types.ObjectId() };

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.MONGODB_DB = "medireach_scoped_revalidate_test";
  await connectToDatabase();
  // Raw inserts: only the link fields matter here.
  await DoctorProfile.collection.insertMany([
    { _id: ids.amit, status: "published", citySlug: "pune", slug: "dr-amit", establishmentIds: [ids.zen], clinics: [] },
    { _id: ids.neha, status: "published", citySlug: "pune", slug: "dr-neha", establishmentIds: [ids.care], clinics: [] },
  ]);
  await Establishment.collection.insertMany([
    { _id: ids.zen, kind: "clinic", status: "published", citySlug: "pune", slug: "zen-clinic", doctors: [{ doctorProfileId: ids.amit }], departments: [] },
    { _id: ids.care, kind: "hospital", status: "published", citySlug: "pune", slug: "care-hospital", doctors: [{ doctorProfileId: ids.neha }], departments: [] },
  ]);
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(() => {
  tags.length = 0;
});

describe("scoped revalidation", () => {
  it("a doctor edit clears that doctor and the sites listing them, nothing else", async () => {
    await revalidateDoctorPages({ id: ids.amit, citySlug: "pune", slug: "dr-amit" });
    expect(tags).toEqual(expect.arrayContaining(["doctors", "doctor:pune/dr-amit", "site:clinic/pune/zen-clinic"]));
    expect(tags).not.toContain("doctor:pune/dr-neha");
    expect(tags).not.toContain("site:hospital/pune/care-hospital");
    expect(tags).not.toContain("establishments");
  });

  it("finds the doctor by address when no id is given", async () => {
    await revalidateDoctorPages({ citySlug: "pune", slug: "dr-neha" });
    expect(tags).toEqual(expect.arrayContaining(["doctor:pune/dr-neha", "site:hospital/pune/care-hospital"]));
    expect(tags).not.toContain("site:clinic/pune/zen-clinic");
  });

  it("a site edit clears that site and the doctors linked to it, nothing else", async () => {
    await revalidateEstablishmentPages({ kind: "clinic", citySlug: "pune", slug: "zen-clinic" });
    expect(tags).toEqual(expect.arrayContaining(["establishments", "site:clinic/pune/zen-clinic", "doctor:pune/dr-amit"]));
    expect(tags).not.toContain("doctor:pune/dr-neha");
    expect(tags).not.toContain("doctors");
  });

  it("a link change clears the sites that gained and lost the doctor", async () => {
    await syncEstablishmentDoctors(ids.amit, [String(ids.zen)], [String(ids.care)]);
    expect(tags).toEqual(expect.arrayContaining(["site:clinic/pune/zen-clinic", "site:hospital/pune/care-hospital"]));
  });
});

describe("per-site data", () => {
  it("is cached per doctor / per site, for a week, without the global list tags", async () => {
    cachedWith.length = 0;
    // Addresses with nothing published: only the cache settings matter here.
    await getPublishedDoctor("pune", "dr-nobody");
    await getPublishedEstablishment("clinic", "pune", "no-clinic");
    const doctor = cachedWith.find((c) => c.key[0]!.startsWith("public-doctor"))!;
    const site = cachedWith.find((c) => c.key[0]!.startsWith("public-establishment"))!;
    expect(doctor.key).toEqual(expect.arrayContaining(["pune", "dr-nobody"]));
    expect(doctor.tags).toContain("doctor:pune/dr-nobody");
    expect(site.tags).toContain("site:clinic/pune/no-clinic");
    for (const c of [doctor, site]) {
      expect(c.tags).not.toContain("doctors");
      expect(c.tags).not.toContain("establishments");
      expect(c.revalidate).toBe(WEEK);
    }
  });
});

describe("build pre-rendering", () => {
  it("is capped at the newest PRERENDER_LIMIT sites (a build may run 45 minutes)", () => {
    const routes = Array.from({ length: PRERENDER_LIMIT + 50 }, (_, i) => ({ slug: `s${i}`, updatedAt: new Date(2026, 0, 1, 0, i).toISOString() }));
    const picked = prerenderRoutes(routes);
    expect(picked).toHaveLength(PRERENDER_LIMIT);
    expect(picked[0]!.slug).toBe(`s${PRERENDER_LIMIT + 49}`);
    expect(prerenderRoutes(routes.slice(0, 3))).toHaveLength(3);
  });
});
