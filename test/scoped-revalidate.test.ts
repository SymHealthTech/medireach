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

  it("an edit no list shows leaves hubs, sitemaps and address lookups cached", async () => {
    await revalidateDoctorPages({ citySlug: "pune", slug: "dr-amit", lists: false }, { id: ids.amit, citySlug: "pune", slug: "dr-amit", lists: false });
    expect(tags).toContain("doctor:pune/dr-amit");
    expect(tags).not.toContain("doctors");
    expect(tags).not.toContain("doctors:pune");
  });

  it("a listed edit clears its own city's hubs only; a moved address always clears the lists", async () => {
    await revalidateDoctorPages({ id: ids.amit, citySlug: "pune", slug: "dr-amit" });
    expect(tags).toContain("doctors:pune");
    tags.length = 0;
    await revalidateDoctorPages({ citySlug: "nashik", slug: "dr-amit", lists: false }, { id: ids.amit, citySlug: "pune", slug: "dr-amit", lists: false });
    expect(tags).toEqual(expect.arrayContaining(["doctors", "doctors:nashik", "doctors:pune"]));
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

describe("long lists", () => {
  it("a city's cards read from the slim query match the full profiles", async () => {
    const { CARD_FIELDS, getCityDoctorCards, indexMasters, toCard } = await import("@/lib/public/data");
    const degree = new mongoose.Types.ObjectId();
    const area = new mongoose.Types.ObjectId();
    const specialty = new mongoose.Types.ObjectId();
    const _id = new mongoose.Types.ObjectId();
    await DoctorProfile.collection.insertOne({
      _id, status: "published", citySlug: "nagpur", slug: "dr-full", subdomain: "full", title: "Dr.", firstName: "Full", middleName: "M", lastName: "Doc",
      photo: { url: "https://x/y.jpg", alt: "a" }, primarySpecialtyId: specialty, secondarySpecialtyIds: [], qualifications: [{ degreeId: degree, specialization: "Medicine" }],
      clinics: [{ name: "One Clinic", areaId: area, addressLine1: "secret line" }], fullBio: "long", updatedAt: new Date("2026-12-01"),
    });
    const masters = {
      cities: [], councils: [], degrees: [{ id: String(degree), name: "MD" }], areas: [{ id: String(area), name: "Sadar", slug: "sadar", cityId: "x" }],
      specialties: [{ id: String(specialty), name: "Physician", slug: "physician", plural: "Physicians" }],
    };
    const full = await DoctorProfile.findById(_id).lean();
    const slim = await DoctorProfile.findById(_id).select(CARD_FIELDS).lean();
    expect(toCard(slim as never, indexMasters(masters))).toEqual(toCard(full as never, indexMasters(masters)));
    const [card] = await getCityDoctorCards("nagpur");
    expect(card).toMatchObject({ fullName: "Dr. Full M Doc", clinicName: "One Clinic" });
    await DoctorProfile.collection.deleteOne({ _id });
  });

  it("10,000 routes stay under the 2 MB the data cache accepts", async () => {
    const { pack, unpack } = await import("@/lib/public/packed-cache");
    const routes = Array.from({ length: 10_000 }, (_, i) => ({
      citySlug: "pune", slug: `dr-${(i * 7919).toString(36)}-${(i * 104729).toString(36)}-general-physician`, subdomain: `dr${(i * 7919).toString(36)}`, updatedAt: new Date(1.79e12 + i * 7.7e6).toISOString(), noindex: false,
    }));
    const packed = pack(routes);
    expect(packed.length).toBeLessThan(1_000_000);
    expect(unpack(packed)).toEqual(routes);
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
