import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import type { MongoClient } from "mongodb";
import { createRequire } from "node:module";
import { connectToDatabase } from "@/lib/db";
import { loginCodeEmail, loginEmail } from "@/lib/auth/login-email";
import {
  LOGIN_CODE_COLLECTION,
  LOGIN_CODE_MAX_ATTEMPTS,
  checkLoginCode,
  createLoginCode,
  sendLoginCode,
  sessionUrlAfterCode,
} from "@/lib/auth/login-code";
import {
  LOGIN_LINK_LIMIT,
  VERIFICATION_COLLECTION,
  callbackUrlFor,
  createLoginToken,
  hashLoginToken,
  hitLoginLinkLimit,
  loginDoctorFor,
  loginTokenValid,
  maskEmail,
  sendLoginLink,
  siteLoginEmail,
} from "@/lib/auth/login-link";
import { DoctorProfile } from "@/models/DoctorProfile";
import { requestLoginCodeAction, verifyLoginCodeAction } from "@/app/login/actions";

const afterTasks: (() => Promise<void>)[] = [];
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "10.0.0.1" }) }));
vi.mock("next/server", () => ({ after: (fn: () => Promise<void>) => void afterTasks.push(fn) }));

// NextAuth's own token hash (not in its exports map), to prove our stored tokens are ones it accepts.
const { hashToken: nextAuthHashToken } = createRequire(import.meta.url)("../node_modules/next-auth/core/lib/utils.js") as {
  hashToken: (token: string, options: { provider: { secret?: string }; secret: string }) => string;
};

let mongod: MongoMemoryServer;
const SECRET = "test-secret-test-secret-test-secret-123";

beforeAll(async () => {
  process.env.AUTH_SESSION_SECRET = SECRET;
  delete process.env.NEXTAUTH_SECRET;
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.MONGODB_DB = "medireach_login_test";
  await connectToDatabase();
  await DoctorProfile.create({ firstName: "Asha", lastName: "Kulkarni", ownerEmail: "Asha@Example.com" });
  await DoctorProfile.create({ firstName: "No", lastName: "Login" });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const tokens = () => mongoose.connection.collection(VERIFICATION_COLLECTION);

describe("login email", () => {
  it("is branded, escapes the name and has a plain-text fallback", () => {
    const m = loginEmail({ name: "Dr. <b>Asha</b>", url: "https://medireach.co.in/login/verify?token=abc&email=a%40b.c" });
    expect(m.subject).toBe("Your MediReach login link");
    expect(m.html).toContain("Log in to MediReach");
    expect(m.html).toContain("Dr. &lt;b&gt;Asha&lt;/b&gt;");
    expect(m.html).toContain("token=abc&amp;email=a%40b.c");
    expect(m.html).toContain("Didn't request this? Ignore this email.");
    expect(m.text).toContain("https://medireach.co.in/login/verify?token=abc&email=a%40b.c");
    expect(m.text).toContain("Didn't request this? Ignore this email.");
    expect(loginEmail({ name: "x", url: "u", welcome: true }).subject).toBe("Manage your MediReach website");
  });

  it("welcome: says the website is live with its link once published, and names the website form", () => {
    const live = loginEmail({ name: "Asha", url: "u", welcome: true, uid: "D1234", site: { liveUrl: "https://medireach.co.in/pune/doctor/asha", formRef: "MR-7K3QPA" } });
    expect(live.subject).toBe("Your MediReach website is live");
    expect(live.html).toContain('href="https://medireach.co.in/pune/doctor/asha"');
    expect(live.text).toContain("https://medireach.co.in/pune/doctor/asha");
    expect(live.text).toContain("ref MR-7K3QPA");
    expect(live.text).toContain("D1234");

    const draft = loginEmail({ name: "Asha", url: "u", welcome: true, site: { formRef: "MR-7K3QPA" } });
    expect(draft.subject).toBe("Manage your MediReach website");
    expect(draft.text).toContain("We'll let you know when it goes live.");
    expect(draft.text).toContain("ref MR-7K3QPA");
    expect(draft.text).not.toContain("Your website:");
    // A plain login link never talks about the website.
    expect(loginEmail({ name: "Asha", url: "u", site: { liveUrl: "https://x.example" } }).text).not.toContain("x.example");
  });
});

describe("login links", () => {
  it("only matches a doctor's ownerEmail (case-insensitive)", async () => {
    expect(await loginDoctorFor("  ASHA@example.com ")).not.toBeNull();
    expect(await loginDoctorFor("someone@example.com")).toBeNull();
  });

  it("sends nothing and stores nothing for unknown emails", async () => {
    const before = await tokens().countDocuments();
    expect(await sendLoginLink("someone@example.com")).toBeNull();
    expect(await tokens().countDocuments()).toBe(before);
  });

  it("stores only a hash, in the format NextAuth's Email provider verifies", async () => {
    const sent = await sendLoginLink("asha@example.com");
    expect(sent).not.toBeNull();
    const url = new URL(sent!.url);
    expect(url.pathname).toBe("/login/verify");
    const raw = url.searchParams.get("token")!;
    expect(raw).toMatch(/^[a-f0-9]{64}$/);
    expect(url.searchParams.get("email")).toBe("asha@example.com");

    const stored = await tokens().findOne({ identifier: "asha@example.com" });
    expect(stored?.token).not.toBe(raw);
    expect(stored?.token).toBe(hashLoginToken(raw));
    expect(stored?.token).toBe(nextAuthHashToken(raw, { provider: {}, secret: SECRET }));
    const ttl = (stored!.expires as Date).getTime() - Date.now();
    expect(ttl).toBeGreaterThan(23.9 * 3600_000);
    expect(ttl).toBeLessThanOrEqual(24 * 3600_000);
    expect(await loginTokenValid(raw, "asha@example.com")).toBe(true);
    expect(await loginTokenValid(raw, "other@example.com")).toBe(false);
  });

  it("is consumed once by the NextAuth MongoDB adapter", async () => {
    const raw = await createLoginToken("asha@example.com");
    const adapter = MongoDBAdapter(mongoose.connection.getClient() as unknown as MongoClient, { databaseName: "medireach_login_test" });
    const first = await adapter.useVerificationToken!({ identifier: "asha@example.com", token: hashLoginToken(raw) });
    expect(first?.identifier).toBe("asha@example.com");
    const second = await adapter.useVerificationToken!({ identifier: "asha@example.com", token: hashLoginToken(raw) });
    expect(second).toBeNull();
    expect(await loginTokenValid(raw, "asha@example.com")).toBe(false);
  });

  it("builds the callback that lands on /account", () => {
    const u = new URL(callbackUrlFor("a".repeat(64), "asha@example.com"));
    expect(u.pathname).toBe("/api/auth/callback/email");
    expect(new URL(u.searchParams.get("callbackUrl")!).pathname).toBe("/account");
  });

  it("allows 3 links per email per 15 minutes, for any email", async () => {
    for (const email of ["asha@example.com", "nobody@example.com"]) {
      const results = [];
      for (let i = 0; i < LOGIN_LINK_LIMIT.max + 1; i++) results.push((await hitLoginLinkLimit(email.toUpperCase())).allowed);
      expect(results).toEqual([true, true, true, false]);
    }
  });
});

describe("login codes (email OTP)", () => {
  const codes = () => mongoose.connection.collection(LOGIN_CODE_COLLECTION);
  const wrong = (code: string) => String((Number(code) + 1) % 1_000_000).padStart(6, "0");

  it("emails the code, escapes the name and has a plain-text fallback", () => {
    const m = loginCodeEmail({ name: "Dr. <b>Asha</b>", code: "042917" });
    expect(m.subject).toBe("042917 is your MediReach login code");
    expect(m.html).toContain("042917");
    expect(m.html).toContain("Dr. &lt;b&gt;Asha&lt;/b&gt;");
    expect(m.html).toContain("expires in 10 minutes");
    expect(m.text).toContain("Your MediReach login code is 042917");
  });

  it("sends nothing and stores nothing for unknown emails", async () => {
    expect(await sendLoginCode("someone@example.com")).toBe(false);
    expect(await codes().countDocuments({ email: "someone@example.com" })).toBe(0);
    expect(await checkLoginCode("someone@example.com", "123456")).toBe(false);
  });

  it("stores only a keyed hash of a 6-digit code, for 10 minutes", async () => {
    const code = await createLoginCode("Asha@Example.com");
    expect(code).toMatch(/^\d{6}$/);
    const doc = await codes().findOne({ email: "asha@example.com" });
    expect(doc?.codeHash).toMatch(/^[a-f0-9]{64}$/);
    expect(JSON.stringify(doc)).not.toContain(code);
    const ttl = (doc!.expires as Date).getTime() - Date.now();
    expect(ttl).toBeGreaterThan(9.9 * 60_000);
    expect(ttl).toBeLessThanOrEqual(10 * 60_000);
  });

  it("accepts the right code once, for the right email only", async () => {
    const code = await createLoginCode("asha@example.com");
    expect(await checkLoginCode("other@example.com", code)).toBe(false);
    expect(await checkLoginCode("asha@example.com", "12345")).toBe(false);
    expect(await checkLoginCode(" ASHA@example.com", code)).toBe(true);
    expect(await checkLoginCode("asha@example.com", code)).toBe(false);
  });

  it(`burns the code after ${LOGIN_CODE_MAX_ATTEMPTS} wrong tries`, async () => {
    const code = await createLoginCode("asha@example.com");
    for (let i = 0; i < LOGIN_CODE_MAX_ATTEMPTS; i++) expect(await checkLoginCode("asha@example.com", wrong(code))).toBe(false);
    expect(await checkLoginCode("asha@example.com", code)).toBe(false);
  });

  it("rejects an expired code, and a new code replaces the old one", async () => {
    const old = await createLoginCode("asha@example.com");
    const fresh = await createLoginCode("asha@example.com");
    if (old !== fresh) expect(await checkLoginCode("asha@example.com", old)).toBe(false);
    expect(await codes().countDocuments({ email: "asha@example.com" })).toBe(1);

    const code = await createLoginCode("asha@example.com");
    await codes().updateOne({ email: "asha@example.com" }, { $set: { expires: new Date(Date.now() - 1000) } });
    expect(await checkLoginCode("asha@example.com", code)).toBe(false);
  });

  it("exchanges a correct code for a NextAuth token the adapter accepts once", async () => {
    expect(await sessionUrlAfterCode("someone@example.com")).toBeNull();
    const u = new URL((await sessionUrlAfterCode("asha@example.com"))!);
    expect(u.pathname).toBe("/api/auth/callback/email");
    expect(new URL(u.searchParams.get("callbackUrl")!).pathname).toBe("/account");
    const raw = u.searchParams.get("token")!;
    expect(raw).toMatch(/^[a-f0-9]{64}$/);
    const adapter = MongoDBAdapter(mongoose.connection.getClient() as unknown as MongoClient, { databaseName: "medireach_login_test" });
    expect((await adapter.useVerificationToken!({ identifier: "asha@example.com", token: hashLoginToken(raw) }))?.identifier).toBe("asha@example.com");
    expect(await adapter.useVerificationToken!({ identifier: "asha@example.com", token: hashLoginToken(raw) })).toBeNull();
  });
});

describe("a website's own login page", () => {
  const form = (o: Record<string, string>) => {
    const fd = new FormData();
    for (const [k, v] of Object.entries(o)) fd.set(k, v);
    return fd;
  };

  it("shows half the email and hides its length", () => {
    expect(maskEmail("DrAsha@gmail.com")).toBe("dra••••@gmail.com");
    expect(maskEmail("a@b.co")).toBe("••••@b.co");
    expect(maskEmail("ab@b.co")).toBe("a••••@b.co");
  });

  it("finds the website's email from its id only", async () => {
    const asha = await DoctorProfile.findOne({ firstName: "Asha" }).lean();
    const none = await DoctorProfile.findOne({ firstName: "No" }).lean();
    expect(await siteLoginEmail({ kind: "doctor", id: String(asha!._id) })).toBe("asha@example.com");
    expect(await siteLoginEmail({ kind: "site", id: String(asha!._id) })).toBeNull();
    expect(await siteLoginEmail({ kind: "doctor", id: String(none!._id) })).toBeNull();
    expect(await siteLoginEmail({ kind: "doctor", id: "nonsense" })).toBeNull();
  });

  it("sends to the website's email whatever the browser posts, and never returns it whole", async () => {
    const doc = await DoctorProfile.create({ firstName: "Ravi", lastName: "Joshi", ownerEmail: "ravijoshi@example.com" });
    const site = { siteKind: "doctor", siteId: String(doc._id) };
    const state = await requestLoginCodeAction({}, form({ ...site, email: "asha@example.com" }));
    expect(state).toEqual({ sent: "ravi••••@example.com" });
    expect(afterTasks).toHaveLength(1);
    await afterTasks[0]!();
    const codes = mongoose.connection.collection(LOGIN_CODE_COLLECTION);
    expect(await codes.countDocuments({ email: "ravijoshi@example.com" })).toBe(1);

    // Another person's valid code doesn't open this website's login.
    const ashas = await createLoginCode("asha@example.com");
    const mine = await createLoginCode("ravijoshi@example.com");
    if (ashas !== mine) expect((await verifyLoginCodeAction({}, form({ ...site, email: "asha@example.com", code: ashas }))).redirectTo).toBeUndefined();
    const ok = await verifyLoginCodeAction({}, form({ ...site, code: mine }));
    expect(new URL(ok.redirectTo!).searchParams.get("email")).toBe("ravijoshi@example.com");
  });

  it("says so when the website has no login email", async () => {
    const none = await DoctorProfile.findOne({ firstName: "No" }).lean();
    expect((await requestLoginCodeAction({}, form({ siteKind: "doctor", siteId: String(none!._id) }))).error).toContain("isn't set up");
  });
});
