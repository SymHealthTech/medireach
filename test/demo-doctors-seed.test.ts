import { afterAll, beforeAll, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { DEMO_DOCTORS } from "@/fixtures/demo-doctors";
import { seedMasters } from "@/lib/seed/masters";
import { seedDemoDoctors } from "@/lib/seed/demo";
import { DoctorProfile } from "@/models/DoctorProfile";

/**
 * `npm run seed:demo` saves every demo doctor with the model's validators on,
 * so a fixture text over a limit (a short bio over 160 characters, Dec 2026)
 * breaks the whole seed. Run the real seed here so that shows up in tests.
 */

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: "medireach_demo_doctors_test" });
  await seedMasters();
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe("seedDemoDoctors", () => {
  it("saves every demo doctor (each fixture passes the model's limits)", async () => {
    const out = await seedDemoDoctors();
    expect(out).toHaveLength(DEMO_DOCTORS.length);
    expect(await DoctorProfile.countDocuments({ status: "published" })).toBe(DEMO_DOCTORS.length);
  }, 120_000);
});
