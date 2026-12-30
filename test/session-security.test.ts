import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

/**
 * Changing or resetting a password ends the logins made before it, and a
 * one-time code never gets more than its allowed tries, even when guesses
 * arrive at the same moment.
 */

let cookie: string | undefined;
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => (cookie ? { value: cookie } : undefined) }), headers: async () => new Headers() }));
let session: { user: { email: string }; loginAt?: number } | null = null;
vi.mock("next-auth", () => ({ getServerSession: async () => session }));

const { connectToDatabase } = await import("@/lib/db");
const { getCurrentAdmin } = await import("@/lib/auth/admin");
const { createSessionToken } = await import("@/lib/auth/session");
const { getCurrentAccount, getCurrentDoctor } = await import("@/lib/auth/doctor");
const { setOwnerPassword } = await import("@/lib/auth/owner-password");
const { checkLoginCode, createLoginCode, LOGIN_CODE_COLLECTION } = await import("@/lib/auth/login-code");
const { checkIntakeCode, createIntakeCode } = await import("@/lib/intake/code");
const { Admin } = await import("@/models/Admin");
const { DoctorProfile } = await import("@/models/DoctorProfile");

let mongod: MongoMemoryServer;
beforeAll(async () => {
  process.env.AUTH_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.MONGODB_DB = "medireach_session_test";
  await connectToDatabase();
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe("password changes end earlier logins", () => {
  it("dashboard users: a reset refuses older sessions, a new login works", async () => {
    const user = await Admin.create({ staffId: "MRS-1001", name: "Asha", role: "sales", passwordHash: "x" });
    cookie = await createSessionToken({ sub: String(user._id), role: "sales", name: "Asha" });
    expect((await getCurrentAdmin())?.staffId).toBe("MRS-1001");
    await Admin.updateOne({ _id: user._id }, { $set: { passwordChangedAt: new Date(Date.now() + 5000) } });
    expect(await getCurrentAdmin()).toBeNull();
    await Admin.updateOne({ _id: user._id }, { $set: { passwordChangedAt: new Date() } });
    cookie = await createSessionToken({ sub: String(user._id), role: "sales", name: "Asha" });
    expect(await getCurrentAdmin()).not.toBeNull();
  });

  it("owners: logins from before the change stop working, on every page", async () => {
    await DoctorProfile.create({ firstName: "Asha", lastName: "Kulkarni", ownerEmail: "asha@example.com" });
    // Never set a password: logins from before this rule keep working.
    session = { user: { email: "Asha@Example.com" } };
    expect((await getCurrentDoctor())?.email).toBe("asha@example.com");
    session = { user: { email: "asha@example.com" }, loginAt: Date.now() - 60_000 };
    expect(await getCurrentAccount()).not.toBeNull();
    await setOwnerPassword("asha@example.com", "letmein123");
    expect(await getCurrentAccount()).toBeNull();
    expect(await getCurrentDoctor()).toBeNull();
    session = { user: { email: "asha@example.com" }, loginAt: Date.now() + 1 };
    expect(await getCurrentAccount()).not.toBeNull();
  });
});

describe("one-time codes under simultaneous guesses", () => {
  it.each([
    ["login", createLoginCode, checkLoginCode, LOGIN_CODE_COLLECTION],
    ["website form", createIntakeCode, checkIntakeCode, "intake_codes"],
  ] as const)("%s code: 40 at once still burn it after the allowed tries", async (_name, create, check, collection) => {
    const code = await create("rush@example.com");
    const col = mongoose.connection.collection(collection);
    const wrong = code === "000000" ? "111111" : "000000";
    const results = await Promise.all(Array.from({ length: 40 }, () => check("rush@example.com", wrong)));
    expect(results.every((r) => r === false)).toBe(true);
    // Used up and gone, so even the right code is refused.
    expect(await col.findOne({ email: "rush@example.com" })).toBeNull();
    expect(await check("rush@example.com", code)).toBe(false);
  });
});
