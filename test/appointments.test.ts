import { inflateRawSync } from "node:zlib";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose, { Types } from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

vi.mock("next/cache", () => ({ unstable_cache: <T>(fn: T) => fn, revalidateTag: () => {}, revalidatePath: () => {} }));

// Signed-in owner / receptionist for the action tests (the real ones read cookies).
let account: unknown = null;
let desk: unknown = null;
vi.mock("@/lib/auth/doctor", async (load) => {
  const real = await load<typeof import("@/lib/auth/doctor")>();
  return { ...real, getCurrentAccount: async () => account };
});
vi.mock("@/lib/auth/desk", async (load) => {
  const real = await load<typeof import("@/lib/auth/desk")>();
  return { ...real, getCurrentDesk: async () => desk };
});
const sent: { to: string; subject: string; attachments?: { filename: string; content: Buffer }[] }[] = [];
let emailOk = true;
vi.mock("@/lib/integrations/email", () => ({
  sendEmail: async (m: { to: string; subject: string; attachments?: { filename: string; content: Buffer }[] }) => {
    sent.push(m);
    return { ok: emailOk };
  },
}));

const { connectToDatabase } = await import("@/lib/db");
const C = await import("@/lib/appointments/constants");
const { buildXlsx, columnName } = await import("@/lib/appointments/xlsx");
const svc = await import("@/lib/appointments/service");
const { transactions, duesFor } = await import("@/lib/appointments/reports");
const { loadPractice, practiceKey, practiceConfig } = await import("@/lib/appointments/practice");
const actions = await import("@/app/practice-actions");
const { runPatientDataJob } = await import("@/lib/appointments/job");
const { createDeskToken, verifyDeskToken } = await import("@/lib/auth/desk");
const { createSessionToken } = await import("@/lib/auth/session");
const { checkOwnerPassword, setOwnerPassword, passwordTakenInPractice } = await import("@/lib/auth/owner-password");
const { Appointment } = await import("@/models/Appointment");
const { Patient } = await import("@/models/Patient");
const { DeskUser } = await import("@/models/DeskUser");
const { DoctorProfile } = await import("@/models/DoctorProfile");
const { Establishment } = await import("@/models/Establishment");
const { PatientDataReport } = await import("@/models/PatientDataReport");

let mongod: MongoMemoryServer;
let doctorKey = "";
let siteKey = "";
let otherKey = "";

beforeAll(async () => {
  process.env.AUTH_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.MONGODB_DB = "medireach_appointments_test";
  await connectToDatabase();
  const doc = await DoctorProfile.create({ firstName: "Asha", lastName: "Sample", ownerEmail: "asha@example.com" });
  const site = await Establishment.create({
    plan: "clinic",
    kind: "clinic",
    themeKey: "general-opd",
    status: "draft",
    name: "Zed Sample Clinic",
    ownerEmail: "zed@example.com",
    address: { line1: "1 Sample Road", pincode: "411045" },
    contact: { phones: ["9800000101"] },
    doctors: [{ name: "Dr. One" }, { name: "Dr. Two" }],
  });
  const other = await DoctorProfile.create({ firstName: "Other", lastName: "Sample", ownerEmail: "other@example.com" });
  doctorKey = practiceKey("doctor", doc._id);
  siteKey = practiceKey("site", site._id);
  otherKey = practiceKey("doctor", other._id);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const asOwner = (doctorId?: string, siteIds: string[] = []) => {
  account = { email: "asha@example.com", name: "Dr. Asha Sample", doctor: doctorId ? { _id: new Types.ObjectId(doctorId) } : null, sites: siteIds.map((id) => ({ _id: new Types.ObjectId(id) })) };
  desk = null;
};
const asDesk = async (practice: string, name = "Priya") => {
  account = null;
  desk = { id: new Types.ObjectId().toHexString(), name, loginName: "priya.test", practice: await loadPractice(practice) };
};
const idOf = (key: string) => key.slice(2);

describe("starting appointment types follow the specialty or clinic type", () => {
  it("maps slugs without false matches", () => {
    const names = (slug: string, hospital = false) => C.defaultVisitTypes({ slug, hospital }).map((t) => t.name);
    expect(names("dentist")).toContain("Cleaning");
    expect(names("paediatric-dentist")).toContain("Filling");
    expect(names("ent-specialist")).toContain("Check-up");
    expect(names("gynaecologist")).toContain("Scan");
    expect(names("maternity-hospital", true)).toContain("Scan");
    expect(names("general-physician")).toEqual(["Consultation", "Follow-up", "BP check", "Dressing", "Nebulisation", "Injection"]);
    expect(names("small-hospital", true)).toContain("OPD consultation");
    expect(names("orthodontist")).toContain("Cleaning"); // not orthopaedics
  });

  it("works out IST days, months and the 3-year cutoff", () => {
    expect(C.istDay(new Date("2026-12-10T20:00:00Z"))).toBe("2026-12-11");
    expect(C.addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(C.addMonths("2027-01", -1)).toBe("2026-12");
    expect(C.retentionCutoffDay("2026-12-11")).toBe("2023-12-01");
  });

  it("validates only the allowed patient fields", () => {
    expect(C.patientSchema.parse({ name: " Ravi Kumar ", age: "34", gender: "male", address: "Wakad", phone: "+91 98765 43210" })).toEqual({ name: "Ravi Kumar", age: 34, gender: "male", address: "Wakad", phone: "9876543210" });
    expect(C.patientSchema.parse({ name: "Ravi", age: "", gender: "", address: "", phone: "" })).toEqual({ name: "Ravi" });
    expect(C.patientSchema.safeParse({ name: "Ravi", phone: "12345" }).success).toBe(false);
    expect(C.passwordSchema.safeParse("abcdefgh").success).toBe(false);
    expect(C.passwordSchema.safeParse("abcdefg1").success).toBe(true);
    expect(C.loginNameSchema.safeParse("Priya.Shah").data).toBe("priya.shah");
    expect(C.loginNameSchema.safeParse("a b").success).toBe(false);
  });
});

/** Read one file out of the .xlsx ZIP. */
function unzipEntry(buf: Buffer, name: string): string {
  let i = buf.length - 22;
  while (buf.readUInt32LE(i) !== 0x06054b50) i--;
  let p = buf.readUInt32LE(i + 16);
  const count = buf.readUInt16LE(i + 10);
  for (let n = 0; n < count; n++) {
    const nameLen = buf.readUInt16LE(p + 28);
    const extra = buf.readUInt16LE(p + 30);
    const comment = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const size = buf.readUInt32LE(p + 20);
    const entry = buf.subarray(p + 46, p + 46 + nameLen).toString("utf8");
    if (entry === name) {
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
      return inflateRawSync(buf.subarray(start, start + size)).toString("utf8");
    }
    p += 46 + nameLen + extra + comment;
  }
  throw new Error(`no ${name}`);
}

describe("Excel writer", () => {
  it("builds a valid workbook with text never read as formulas", () => {
    const buf = buildXlsx([{ name: "Visits/2026", rows: [["Name", "Fee"], ["=HYPERLINK(\"x\")", 300], ["A & B <c>", null]] }]);
    expect(buf.subarray(0, 4).toString("hex")).toBe("504b0304");
    expect(unzipEntry(buf, "xl/workbook.xml")).toContain('name="Visits 2026"');
    const sheet = unzipEntry(buf, "xl/worksheets/sheet1.xml");
    expect(sheet).toContain('t="inlineStr"');
    expect(sheet).not.toContain("<f>");
    expect(sheet).toContain("=HYPERLINK(&quot;x&quot;)");
    expect(sheet).toContain("A &amp; B &lt;c&gt;");
    expect(sheet).toContain("<v>300</v>");
    expect(columnName(0)).toBe("A");
    expect(columnName(27)).toBe("AB");
  });
});

describe("queue, patients and fees", () => {
  beforeEach(async () => {
    await Promise.all([Appointment.deleteMany({}), Patient.deleteMany({}), PatientDataReport.deleteMany({})]);
  });

  it("numbers patients and tokens per practice, also when added at once", async () => {
    const day = C.istDay();
    const people = await Promise.all(["Ravi Kumar", "Sita Devi", "Amit Shah", "Neha Joshi", "Om Patil"].map((name) => svc.createPatient(doctorKey, { name })));
    expect(people.map((p) => p.no).sort()).toEqual([1, 2, 3, 4, 5]);
    const rows = await Promise.all(people.map((p) => svc.addToQueue(doctorKey, { patientId: String(p._id), day })));
    expect(rows.map((r) => r.token).sort()).toEqual([1, 2, 3, 4, 5]);
    const other = await svc.createPatient(otherKey, { name: "Ravi Kumar" });
    expect(other.no).toBe(1);
    expect((await svc.addToQueue(otherKey, { patientId: String(other._id), day })).token).toBe(1);
    // Another practice's patient can't be queued here.
    await expect(svc.addToQueue(doctorKey, { patientId: String(other._id), day })).rejects.toThrow("Patient not found");
  });

  it("finds old patients by name, mobile or number, only in the same practice", async () => {
    await svc.createPatient(doctorKey, { name: "Ravi Kumar", phone: "9876543210", age: 40 });
    await svc.createPatient(doctorKey, { name: "Kumar Sanu", phone: "9123456780" });
    await svc.createPatient(otherKey, { name: "Ravi Kumar", phone: "9876543210" });
    expect((await svc.searchPatients(doctorKey, "ravi")).map((p) => p.name)).toEqual(["Ravi Kumar"]);
    expect((await svc.searchPatients(doctorKey, "kum")).length).toBe(2);
    expect((await svc.searchPatients(doctorKey, "98765")).map((p) => p.name)).toEqual(["Ravi Kumar"]);
    expect((await svc.searchPatients(doctorKey, "P-2")).map((p) => p.name)).toEqual(["Kumar Sanu"]);
    expect((await svc.searchPatients(doctorKey, "r.*")).length).toBe(0); // regex characters are literal
    expect((await svc.searchPatients(doctorKey, "")).length).toBe(2);
  });

  it("keeps payments within the fee, and counts income on the day it is received", async () => {
    const p = await svc.createPatient(doctorKey, { name: "Ravi Kumar" });
    const yesterday = C.addDays(C.istDay(), -1);
    const v = await Appointment.create({ practice: doctorKey, patientId: p._id, day: yesterday, token: 1, fee: 500, paid: 200, payments: [{ amount: 200, mode: "cash", day: yesterday }] });
    await expect(svc.addPayment(doctorKey, String(v._id), 400, "upi")).rejects.toThrow("Only ₹300 is due");
    const row = await svc.addPayment(doctorKey, String(v._id), 300, "upi");
    expect(row).toMatchObject({ fee: 500, paid: 500, balance: 0 });
    await expect(svc.updateVisit(doctorKey, String(v._id), { fee: 100 })).rejects.toThrow("can't be less");
    await expect(svc.removeVisit(doctorKey, String(v._id), "owner")).rejects.toThrow("payment is recorded");

    const today = await transactions(doctorKey, "day", C.istDay());
    expect(today.totals).toMatchObject({ visits: 0, collected: 300 });
    const day1 = await transactions(doctorKey, "day", yesterday);
    expect(day1.totals).toMatchObject({ visits: 1, patients: 1, fees: 500, balance: 0, collected: 200 });
    const all = await transactions(doctorKey, "all", "all");
    expect(all.totals.collected).toBe(500);
    expect(all.byMode).toEqual([
      { mode: "cash", amount: 200 },
      { mode: "upi", amount: 300 },
    ]);
    const month = await transactions(doctorKey, "month", yesterday.slice(0, 7));
    expect(month.series.length).toBe(C.daysInMonth(yesterday.slice(0, 7)));
  });

  it("lists unpaid balances and leaves cancelled visits out of totals", async () => {
    const p = await svc.createPatient(doctorKey, { name: "Sita Devi" });
    const day = C.istDay();
    await svc.addToQueue(doctorKey, { patientId: String(p._id), day, fee: 300, payment: { amount: 100, mode: "cash" } });
    const b = await svc.addToQueue(doctorKey, { patientId: String(p._id), day, fee: 200 });
    await svc.setStatus(doctorKey, b.id, "cancelled", "owner");
    const dues = await duesFor(doctorKey);
    expect(dues).toMatchObject({ total: 200, count: 1 });
    expect((await transactions(doctorKey, "day", day)).totals).toMatchObject({ visits: 1, fees: 300, balance: 200, collected: 100 });
  });

  it("locks checked patients: never the reception, the doctor only for 8 days", async () => {
    const p = await svc.createPatient(doctorKey, { name: "Meena Patil" });
    const today = C.istDay();
    const at = (daysAgo: number, token: number) => Appointment.create({ practice: doctorKey, patientId: p._id, day: C.addDays(today, -daysAgo), token, status: "checked", checkedAt: new Date() });

    const fresh = String((await at(0, 1))._id);
    await expect(svc.removeVisit(doctorKey, fresh, "desk")).rejects.toThrow("Ask the doctor");
    await expect(svc.setStatus(doctorKey, fresh, "cancelled", "desk")).rejects.toThrow("Ask the doctor");
    await expect(svc.setStatus(doctorKey, fresh, "waiting", "desk")).rejects.toThrow("Ask the doctor");

    const day8 = String((await at(8, 2))._id);
    await svc.removeVisit(doctorKey, day8, "owner");
    expect(await Appointment.exists({ _id: day8 })).toBeNull();

    const day9 = String((await at(9, 3))._id);
    await expect(svc.removeVisit(doctorKey, day9, "owner")).rejects.toThrow("more than 8 days");
    await expect(svc.setStatus(doctorKey, day9, "cancelled", "owner")).rejects.toThrow("more than 8 days");
    await expect(svc.setStatus(doctorKey, day9, "waiting", "owner")).rejects.toThrow("more than 8 days");

    // Waiting (not checked) visits stay removable by the reception.
    const waiting = await Appointment.create({ practice: doctorKey, patientId: p._id, day: today, token: 4 });
    await svc.removeVisit(doctorKey, String(waiting._id), "desk");
    expect(C.checkedChangeOpen(C.addDays(today, -8), today)).toBe(true);
    expect(C.checkedChangeOpen(C.addDays(today, -9), today)).toBe(false);
  });

  it("puts website requests in the queue once, matched to old patients", async () => {
    const old = await svc.createPatient(siteKey, { name: "Ravi Kumar", phone: "9876543210", age: 40, gender: "male" });
    const inquiryId = new Types.ObjectId();
    const tomorrow = new Date(Date.now() + 86_400_000);
    const row = await svc.addOnlineBooking({ practice: siteKey, inquiryId, name: "ravi  kumar", phone: "9876543210", preferredDate: tomorrow, preferredTime: "evening", doctorName: "Dr. Two" });
    expect(row).toMatchObject({ source: "online", day: C.istDay(tomorrow), preferredTime: "Evening", doctorName: "Dr. Two", patient: { id: String(old._id), age: 40 } });
    expect(await svc.addOnlineBooking({ practice: siteKey, inquiryId, name: "Ravi Kumar", phone: "9876543210" })).toBeNull();
    const child = await svc.addOnlineBooking({ practice: siteKey, inquiryId: new Types.ObjectId(), name: "Chintu Kumar", phone: "9876543210" });
    expect(child?.patient.id).not.toBe(String(old._id));
    expect(child?.day).toBe(C.istDay());
  });
});

describe("who may do what", () => {
  beforeEach(async () => {
    await Promise.all([Appointment.deleteMany({}), Patient.deleteMany({}), DeskUser.deleteMany({})]);
  });

  it("owners run their own queue only; receptionists can't check, see fees or reach settings", async () => {
    asOwner(idOf(doctorKey));
    const added = await actions.addVisitAction(doctorKey, { patient: { name: "Ravi Kumar", phone: "9876543210", age: "40", gender: "male", address: "Wakad" }, day: C.istDay(), type: "Follow-up", fee: "300", paidNow: "100", mode: "upi" });
    expect(added).toMatchObject({ ok: true, data: { token: 1, type: "Follow-up", fee: 300, paid: 100, balance: 200 } });
    expect(await actions.queueAction(otherKey, C.istDay())).toEqual({ ok: false, error: expect.stringContaining("log in") });
    const id = added.ok ? added.data.id : "";
    expect(await actions.setCheckedAction(doctorKey, id, true)).toMatchObject({ ok: true, data: { status: "checked" } });

    await asDesk(doctorKey);
    const q = await actions.queueAction(doctorKey, C.istDay());
    expect(q.ok && q.data[0]).toMatchObject({ fee: 0, paid: 0, payments: [] });
    expect(await actions.setCheckedAction(doctorKey, id, false)).toMatchObject({ ok: false });
    expect(await actions.addPaymentAction(doctorKey, id, 100, "cash")).toMatchObject({ ok: false });
    expect(await actions.saveVisitTypesAction(doctorKey, [{ name: "X ray" }])).toMatchObject({ ok: false });
    expect(await actions.createDeskUserAction(doctorKey, { name: "Eve", loginName: "eve.desk", password: "secret123" })).toMatchObject({ ok: false });
    expect(await actions.queueAction(siteKey, C.istDay())).toMatchObject({ ok: false });
    // The desk adds patients; the usual fee comes from the type, not from the desk.
    const deskAdd = await actions.addVisitAction(doctorKey, { patient: { name: "Sita Devi" }, day: C.istDay(), type: "Consultation", fee: "999" });
    expect(deskAdd).toMatchObject({ ok: true, data: { token: 2, fee: 0 } });
    expect((await Appointment.findById(deskAdd.ok ? deskAdd.data.id : "").lean())?.createdBy).toBe("Priya");
  });

  it("receptionists may enter fees once the owner allows it", async () => {
    asOwner(idOf(doctorKey));
    expect(await actions.setDeskFeesAction(doctorKey, true)).toEqual({ ok: true, data: undefined });
    await asDesk(doctorKey);
    const r = await actions.addVisitAction(doctorKey, { patient: { name: "Om Patil" }, day: C.istDay(), fee: "250", paidNow: "250" });
    expect(r).toMatchObject({ ok: true, data: { fee: 250, paid: 250 } });
    asOwner(idOf(doctorKey));
    await actions.setDeskFeesAction(doctorKey, false);
    expect((await practiceConfig(doctorKey)).deskFees).toBe(false);
  });

  it("receptionist logins: unique names, distinct passwords, password change ends sessions", async () => {
    asOwner(undefined, [idOf(siteKey)]);
    await setOwnerPassword("zed@example.com", "ownerpass1");
    const a = await actions.createDeskUserAction(siteKey, { name: "Priya Patil", loginName: "Priya.Zed", password: "deskpass1" });
    expect(a).toMatchObject({ ok: true, data: { loginName: "priya.zed" } });
    expect(await actions.createDeskUserAction(siteKey, { name: "Other", loginName: "priya.zed", password: "deskpass2" })).toMatchObject({ ok: false, error: expect.stringContaining("taken") });
    expect(await actions.createDeskUserAction(siteKey, { name: "Other", loginName: "other.zed", password: "deskpass1" })).toMatchObject({ ok: false, error: expect.stringContaining("different password") });
    expect(await actions.createDeskUserAction(siteKey, { name: "Other", loginName: "other.zed", password: "ownerpass1" })).toMatchObject({ ok: false, error: expect.stringContaining("different password") });
    expect(await passwordTakenInPractice({ practice: siteKey, plain: "deskpass1", exceptDeskId: a.ok ? a.data.id : "" })).toBe(false);

    const id = a.ok ? a.data.id : "";
    const before = await DeskUser.findById(id).lean();
    expect(await actions.changeDeskPasswordAction(siteKey, id, "newdesk22")).toEqual({ ok: true, data: undefined });
    const after = await DeskUser.findById(id).lean();
    expect(after!.sessionVersion).toBe(before!.sessionVersion + 1);

    // Another owner can't touch it.
    asOwner(idOf(otherKey));
    expect(await actions.deleteDeskUserAction(siteKey, id)).toMatchObject({ ok: false });
    asOwner(undefined, [idOf(siteKey)]);
    expect(await actions.deleteDeskUserAction(siteKey, id)).toEqual({ ok: true, data: undefined });
    expect(await DeskUser.countDocuments()).toBe(0);
  });

  it("owner passwords are checked, and desk tokens never pass as admin tokens", async () => {
    await setOwnerPassword("ASHA@example.com", "letmein123");
    expect(await checkOwnerPassword("asha@example.com", "letmein123")).toBe(true);
    expect(await checkOwnerPassword("asha@example.com", "wrong12345")).toBe(false);
    expect(await checkOwnerPassword("nobody@example.com", "letmein123")).toBe(false);
    const token = await createDeskToken({ id: new Types.ObjectId().toHexString(), version: 3 });
    expect(await verifyDeskToken(token)).toMatchObject({ version: 3 });
    const admin = await createSessionToken({ sub: new Types.ObjectId().toHexString(), role: "superadmin", name: "A" });
    expect(await verifyDeskToken(admin)).toBeNull();
  });
});

describe("patient-data job", () => {
  beforeEach(async () => {
    await Promise.all([Appointment.deleteMany({}), Patient.deleteMany({}), PatientDataReport.deleteMany({})]);
    sent.length = 0;
    emailOk = true;
  });

  it("emails last month once, a full copy in January, and deletes 3-year-old months after a final copy", async () => {
    const oldP = await svc.createPatient(doctorKey, { name: "Old Patient" });
    const newP = await svc.createPatient(doctorKey, { name: "New Patient" });
    await Appointment.create([
      { practice: doctorKey, patientId: oldP._id, day: "2023-11-20", token: 1, fee: 100 },
      { practice: doctorKey, patientId: newP._id, day: "2026-12-05", token: 1, fee: 300, paid: 300, payments: [{ amount: 300, mode: "cash", day: "2026-12-05" }] },
    ]);
    await Patient.updateOne({ _id: oldP._id }, { lastVisitDay: "2023-11-20" });
    await Patient.updateOne({ _id: newP._id }, { lastVisitDay: "2026-12-05" });

    // 2 Jan 2027: monthly (Dec 2026), yearly (2026) and the Nov 2023 deletion with its final copy.
    const now = new Date("2027-01-02T03:00:00Z");
    const dry = await runPatientDataJob({ now, dryRun: true });
    expect(dry.sent.map((s) => s.kind).sort()).toEqual(["monthly", "purge", "yearly"]);
    expect(await Appointment.countDocuments()).toBe(2);
    expect(sent).toHaveLength(0);

    const r = await runPatientDataJob({ now });
    expect(sent.map((m) => m.subject)).toEqual([
      "Final copy: patient records from November 2023 are being deleted",
      "Your patients for December 2026 (Excel)",
      "Please download: full copy of your patient records (2026)",
    ]);
    expect(sent.every((m) => m.to === "asha@example.com" && m.attachments?.[0]?.filename.endsWith(".xlsx"))).toBe(true);
    expect(unzipEntry(sent[1]!.attachments![0]!.content, "xl/worksheets/sheet2.xml")).toContain("New Patient");
    expect(r).toMatchObject({ deletedVisits: 1, deletedPatients: 1 });
    expect(await Patient.exists({ _id: oldP._id })).toBeNull();

    await runPatientDataJob({ now });
    expect(sent).toHaveLength(3); // nothing twice
  });

  it("keeps a month while its final copy can't be sent, and deletes it once overdue", async () => {
    const p = await svc.createPatient(doctorKey, { name: "Old Patient" });
    await Appointment.create({ practice: doctorKey, patientId: p._id, day: "2023-11-20", token: 1 });
    emailOk = false;
    await runPatientDataJob({ now: new Date("2026-12-02T03:00:00Z") });
    expect(await Appointment.countDocuments()).toBe(1);
    await runPatientDataJob({ now: new Date("2027-02-02T03:00:00Z") });
    expect(await Appointment.countDocuments()).toBe(0);
  });
});
