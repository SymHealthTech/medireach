import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

vi.mock("next/cache", () => ({ unstable_cache: <T>(fn: T) => fn, revalidateTag: () => {}, revalidatePath: () => {} }));

const { connectToDatabase } = await import("@/lib/db");
const { seedMasters } = await import("@/lib/seed/masters");
const { buildPublicEstablishment, getPublishedEstablishment } = await import("@/lib/public/establishments");
const { getPublishedDoctor } = await import("@/lib/public/data");
const seo = await import("@/lib/seo/establishment");
const { clinicPageJsonLd, clinicPageTitle, profileJsonLd, siteNodeId } = await import("@/lib/seo/profile");
const { doctorClinicPages, siteDoctorPages, withDoctorPages } = await import("@/lib/seo/pages");
const { ClinicOfDoctorPage, DoctorAtSitePage } = await import("@/components/public/PracticePages");
const { linkSuggestions } = await import("@/lib/admin/link-suggestions");
const { resolveSiteTemplate } = await import("@/templates/registry");
const { default: ClinicClassic } = await import("@/templates/clinic/classic");
const { Area } = await import("@/models/Area");
const { City } = await import("@/models/City");
const { ClinicCategory } = await import("@/models/ClinicCategory");
const { DoctorProfile } = await import("@/models/DoctorProfile");
const { Establishment } = await import("@/models/Establishment");

let mongod: MongoMemoryServer;
let ids: { pune: mongoose.Types.ObjectId; baner: mongoose.Types.ObjectId; skin: mongoose.Types.ObjectId; hosp: mongoose.Types.ObjectId };

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.MONGODB_DB = "medireach_site_public_test";
  await connectToDatabase();
  await seedMasters();
  const pune = (await City.findOne({ slug: "pune" }).lean())!;
  ids = {
    pune: pune._id,
    baner: (await Area.findOne({ slug: "baner", cityId: pune._id }).lean())!._id,
    skin: (await ClinicCategory.findOne({ slug: "skin" }).lean())!._id,
    hosp: (await ClinicCategory.findOne({ slug: "small-hospital" }).lean())!._id,
  };
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const clinicAt = (extra: Record<string, unknown> = {}) => ({
  kind: "clinic",
  plan: "clinic",
  status: "published",
  name: "Shree Skin Clinic",
  categoryId: ids.skin,
  themeKey: "skin",
  citySlug: "pune",
  address: { line1: "12 Baner Road", areaId: ids.baner, cityId: ids.pune, state: "Maharashtra", pincode: "411045" },
  contact: { phones: ["9800000001"] },
  internalNotes: "SECRET NOTE",
  contactPerson: { name: "Owner Person", phone: "9800000099" },
  ownerEmail: "owner@example.com",
  ...extra,
});

describe("public clinic/hospital sites", () => {
  it("exposes only public fields and published doctors", async () => {
    const live = await DoctorProfile.create({ firstName: "Amit", lastName: "Shah", status: "published", citySlug: "pune", slug: "dr-amit-shah-dermatologist" });
    const draft = await DoctorProfile.create({ firstName: "Draft", lastName: "Doctor", status: "draft" });
    const e = await Establishment.create(
      clinicAt({
        slug: "shree-skin-clinic-baner",
        doctors: [{ doctorProfileId: live._id, role: "Consultant" }, { doctorProfileId: draft._id }, { name: "Dr. Visiting", specialty: "Trichologist" }],
      }),
    );
    const site = (await getPublishedEstablishment("clinic", "pune", "shree-skin-clinic-baner"))!;
    expect(site.url).toMatch(/\/pune\/clinic\/shree-skin-clinic-baner$/);
    expect(site.doctors.map((d) => d.name)).toEqual(["Dr. Amit Shah", "Dr. Visiting"]);
    expect(site.doctors[0]).toMatchObject({ role: "Consultant", url: expect.stringContaining("/pune/doctor/dr-amit-shah-dermatologist") });
    const json = JSON.stringify(site);
    for (const secret of ["SECRET NOTE", "Owner Person", "9800000099", "owner@example.com", "Draft"]) expect(json).not.toContain(secret);
    expect(site.phones).toEqual(["919800000001"]);

    // Drafts never resolve publicly.
    await Establishment.updateOne({ _id: e._id }, { $set: { status: "draft" } });
    expect(await getPublishedEstablishment("clinic", "pune", "shree-skin-clinic-baner")).toBeNull();
    await Establishment.updateOne({ _id: e._id }, { $set: { status: "published" } });
    expect(await getPublishedEstablishment("hospital", "pune", "shree-skin-clinic-baner")).toBeNull(); // wrong kind
  });

  it("lists department doctors with and without a portfolio, in Doctors-step order", async () => {
    const live = await DoctorProfile.create({ firstName: "Kiran", lastName: "Joshi", status: "published", citySlug: "pune", slug: "dr-kiran-joshi" });
    const doc = (
      await Establishment.create(
        clinicAt({
          name: "Dept Hospital",
          kind: "hospital",
          plan: "hospital",
          slug: "dept-hospital-baner",
          categoryId: ids.hosp,
          themeKey: "small-hospital",
          doctors: [{ key: "a1", name: "Dr. Plain", specialty: "Surgeon" }, { doctorProfileId: live._id }, { name: "Dr. Older" }],
          departments: [{ name: "Surgery", doctorIds: [live._id], doctorKeys: ["a1", "n2", "gone"] }],
        }),
      )
    ).toObject();
    const site = (await buildPublicEstablishment(doc))!;
    expect(site.departments[0]!.doctors.map((d) => d.name)).toEqual(["Dr. Plain", "Dr. Kiran Joshi", "Dr. Older"]);
  });

  it("builds breadcrumbs, quick facts and JSON-LD without ratings", async () => {
    const doc = (await Establishment.create(clinicAt({ name: "Sai Hospital", kind: "hospital", plan: "hospital", slug: "sai-hospital-baner", categoryId: ids.hosp, themeKey: "small-hospital", is24x7: true, beds: { total: 8, types: [{ type: "General", count: 6 }, { type: "ICU", count: 2 }] }, insurance: { cashless: true, providers: ["Star Health"] }, registration: { authority: "PMC", number: "NH-1" } }))).toObject();
    const site = (await buildPublicEstablishment(doc))!;
    expect(seo.establishmentBreadcrumbs(site).map((c) => c.name)).toEqual(["Home", "Pune", "Hospitals", "Baner", "Sai Hospital"]);
    // A hospital with a specific type goes through its type hub.
    const typed = { ...site, category: { name: "Maternity Hospital", slug: "maternity-hospital", plural: "Maternity Hospitals" } };
    const crumbs = seo.establishmentBreadcrumbs(typed);
    expect(crumbs.map((c) => c.name)).toEqual(["Home", "Pune", "Hospitals", "Maternity Hospitals", "Baner", "Sai Hospital"]);
    expect(crumbs.map((c) => c.url.replace(/^https?:\/\/[^/]+/, ""))).toEqual(["/", "/pune", "/pune/hospitals", "/pune/hospitals/maternity-hospital", "/pune/hospitals/maternity-hospital/baner", "/pune/hospital/sai-hospital-baner"]);
    const facts = seo.establishmentQuickFacts(site).map((f) => f.answer).join(" ");
    expect(facts).toContain("open 24 hours, all 7 days");
    expect(facts).toContain("8 beds: 6 general and 2 ICU");
    expect(facts).toContain("Yes, with Star Health.");

    const ld = seo.establishmentJsonLd(site);
    const node = ld["@graph"][0] as Record<string, unknown>;
    expect(node["@type"]).toBe("Hospital");
    expect(node["@id"]).toBe(`${site.url}#organization`);
    expect(node.identifier).toMatchObject({ value: "NH-1" });
    expect(JSON.stringify(ld)).not.toMatch(/aggregateRating|"review"|ratingValue/i);
    expect(seo.establishmentTitle(seo.seoInputOf(site))).toBe("Sai Hospital – Hospital in Baner, Pune | MediReach");
  });

  it("links a doctor's clinic to its published site, in the page and the JSON-LD", async () => {
    const e = await Establishment.create(clinicAt({ name: "Linked Clinic", slug: "linked-clinic-baner" }));
    const unpublished = await Establishment.create(clinicAt({ name: "Hidden Clinic", slug: "hidden-clinic-baner", status: "draft" }));
    const clinic = (establishmentId: unknown, name: string) => ({ name, addressLine1: "A", areaId: ids.baner, cityId: ids.pune, state: "MH", pincode: "411045", establishmentId });
    await DoctorProfile.create({
      firstName: "Neha",
      lastName: "Rao",
      status: "published",
      citySlug: "pune",
      slug: "dr-neha-rao-dermatologist",
      clinics: [clinic(e._id, "Linked Clinic"), clinic(unpublished._id, "Hidden Clinic")],
    });
    const d = (await getPublishedDoctor("pune", "dr-neha-rao-dermatologist"))!;
    expect(d.clinics[0]!.site).toEqual({ name: "Linked Clinic", url: expect.stringContaining("/pune/clinic/linked-clinic-baner") });
    expect(d.clinics[1]!.site).toBeUndefined();
    const nodes = profileJsonLd(d)["@graph"] as Record<string, unknown>[];
    expect(nodes.some((n) => n["@id"] === siteNodeId(d.clinics[0]!.site!.url))).toBe(true);
  });

  it("gives a doctor without a portfolio a page on the clinic's website, and links one with a portfolio to theirs", async () => {
    const live = await DoctorProfile.create({ firstName: "Isha", lastName: "Kale", status: "published", citySlug: "pune", slug: "dr-isha-kale", subdomain: "drishakale" });
    const doc = (
      await Establishment.create(
        clinicAt({ name: "Name Clinic", slug: "name-clinic-baner", subdomain: "nameclinic", doctors: [{ doctorProfileId: live._id }, { name: "Dr. Neha Joshi", specialty: "Dermatologist", qualifications: "MBBS, MD" }, { name: "Dr. Neha Joshi" }, { name: "Dr. Out Side", profileUrl: "https://practo.com/x" }] }),
      )
    ).toObject();
    const site = (await buildPublicEstablishment(doc))!;
    const pages = siteDoctorPages(site);
    expect(pages.map((p) => p.url)).toEqual(["dr-neha-joshi", "dr-neha-joshi-2", "dr-out-side"].map((x) => `${site.websiteUrl}/doctors/${x}`));
    const linked = withDoctorPages(site);
    expect(linked.doctors.map((d) => d.url)).toEqual([expect.stringContaining("drishakale"), pages[0]!.url, pages[0]!.url, "https://practo.com/x"]);
    // No address of its own: nowhere to serve them.
    expect(siteDoctorPages({ ...site, websiteUrl: site.url })).toEqual([]);

    const neha = pages[0]!;
    expect(seo.siteDoctorTitle(site, neha.doctor)).toBe("Dr. Neha Joshi – Dermatologist at Name Clinic, Baner, Pune");
    expect(seo.siteDoctorIntro(site, neha.doctor)).toBe("Dr. Neha Joshi, MBBS, MD, Dermatologist, sees patients at Name Clinic, a skin clinic in Baner, Pune.");
    const ld = seo.siteDoctorJsonLd(site, neha);
    expect(JSON.stringify(ld)).not.toMatch(/aggregateRating|"review"/i);
    expect(ld["@graph"][0]).toMatchObject({ "@type": "ProfilePage", mainEntity: { "@type": "Person", name: "Dr. Neha Joshi", alternateName: ["Dr Neha Joshi", "Neha Joshi"], worksFor: { "@id": siteNodeId(site.websiteUrl) } } });
    const html = renderToStaticMarkup(createElement(DoctorAtSitePage, { site, page: neha }));
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("Name Clinic");
    // The website's intro names every doctor.
    expect(seo.establishmentIntro(seo.seoInputOf(site))).toContain("with 4 doctors: Dr. Isha Kale, Dr. Neha Joshi");
    // The city is the locality; the area is part of the street address.
    const node = seo.establishmentJsonLd(site)["@graph"][0] as { address: Record<string, string> };
    expect(node.address).toMatchObject({ addressLocality: "Pune", streetAddress: "12 Baner Road, Baner" });
  });

  it("gives a doctor's clinic a page on the doctor's website only while it has no website of its own", async () => {
    const e = await Establishment.create(clinicAt({ name: "Own Site Clinic", slug: "own-site-clinic-baner", subdomain: "ownsiteclinic" }));
    const clinic = (name: string, extra = {}) => ({ name, type: "own_clinic", addressLine1: "A", areaId: ids.baner, cityId: ids.pune, state: "Maharashtra", pincode: "411045", ...extra });
    await DoctorProfile.create({
      firstName: "Om", lastName: "Pawar", status: "published", citySlug: "pune", slug: "dr-om-pawar", subdomain: "drompawar", mobile: "9800000007",
      clinics: [clinic("Pawar Clinic"), clinic("Own Site Clinic", { establishmentId: e._id }), clinic("City Hospital", { type: "hospital_visiting" })],
    });
    const d = (await getPublishedDoctor("pune", "dr-om-pawar"))!;
    const pages = doctorClinicPages(d);
    expect(pages.map((p) => p.url)).toEqual([`${d.websiteUrl}/clinics/pawar-clinic`, `${d.websiteUrl}/clinics/city-hospital`]);
    expect(clinicPageTitle(d, pages[0]!.clinic)).toBe("Pawar Clinic, Baner, Pune – Dr. Om Pawar");
    expect(clinicPageTitle(d, pages[1]!.clinic)).toBe("Dr. Om Pawar at City Hospital, Baner, Pune");
    const nodes = profileJsonLd(d)["@graph"] as Record<string, unknown>[];
    expect(nodes.find((n) => n.name === "Pawar Clinic")).toMatchObject({ "@type": "MedicalClinic", url: pages[0]!.url, member: { "@id": `${d.websiteUrl}#physician` } });
    // A hospital the doctor only visits: never given the doctor's website, phone or hours.
    const hospital = nodes.find((n) => n.name === "City Hospital")!;
    expect(hospital["@type"]).toBe("Hospital");
    for (const k of ["url", "telephone", "openingHoursSpecification"]) expect(hospital).not.toHaveProperty(k);
    const html = renderToStaticMarkup(createElement(ClinicOfDoctorPage, { doctor: d, page: pages[0]! }));
    expect(html).toContain("Pawar Clinic in Baner, Pune is the clinic of Dr. Om Pawar");
    expect(clinicPageJsonLd(d, pages[0]!)["@graph"][0]).toMatchObject({ name: "Pawar Clinic" });

    // Both are in the website's own sitemap.
    const { GET } = await import("@/app/website-sitemap/[sub]/route");
    const xml = await (await GET(new Request("http://x"), { params: Promise.resolve({ sub: "drompawar" }) })).text();
    expect([...xml.matchAll(/<loc>([^<]*)/g)].map((m) => m[1])).toEqual([d.websiteUrl, ...pages.map((p) => p.url)]);
  });

  it("suggests linking a doctor and a clinic that name each other but aren't linked", async () => {
    const e = await Establishment.create(clinicAt({ name: "Suggest Clinic", slug: "suggest-clinic", doctors: [{ name: "Dr Tara Bose" }] }));
    const place = { addressLine1: "A", areaId: ids.baner, cityId: ids.pune, state: "Maharashtra", pincode: "411045" };
    const byClinic = await DoctorProfile.create({ firstName: "Uma", lastName: "Sen", status: "published", citySlug: "pune", slug: "dr-uma-sen", clinics: [{ name: "suggest  clinic", ...place }] });
    const byDoctor = await DoctorProfile.create({ firstName: "Tara", lastName: "Bose", status: "published", citySlug: "pune", slug: "dr-tara-bose", clinics: [{ name: "Elsewhere", ...place }] });
    const mine = async () => (await linkSuggestions()).filter((s) => s.site.id === String(e._id)).map((s) => [s.doctor.id, s.because]);
    expect(await mine()).toEqual(expect.arrayContaining([[String(byClinic._id), "clinic-name"], [String(byDoctor._id), "doctor-name"]]));
    await DoctorProfile.updateOne({ _id: byClinic._id }, { $set: { establishmentIds: [e._id] } });
    expect(await mine()).toEqual([[String(byDoctor._id), "doctor-name"]]);
  });

  it("renders Classic for design slots that aren't ready", () => {
    expect(resolveSiteTemplate("clinic", "t3", { portfolio: [], clinic: ["classic"] })).toBe(ClinicClassic);
    expect(resolveSiteTemplate("clinic", "classic")).toBe(ClinicClassic);
  });
});
