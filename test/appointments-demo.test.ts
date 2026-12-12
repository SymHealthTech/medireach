import { describe, expect, it } from "vitest";
import { addDays } from "@/lib/appointments/constants";
import {
  buildDemoPractice,
  demoAddPayment,
  demoAddVisit,
  demoDayStats,
  demoDues,
  demoHistory,
  demoQueue,
  demoRemoveVisit,
  demoSearch,
  demoSetStatus,
  demoTransactions,
  demoUpdateVisit,
  normalizeDemoPeriod,
} from "@/lib/appointments/demo";

const today = "2026-12-12";
const input = { practice: "demo:arnav-deshpande", name: "Dr. Arnav Deshpande", slug: "general-physician", today };

describe("demo appointment data", () => {
  it("is the same every time for the same practice and day (server and browser match)", () => {
    expect(JSON.stringify(buildDemoPractice(input))).toBe(JSON.stringify(buildDemoPractice(input)));
    expect(buildDemoPractice({ ...input, practice: "demo:other" }).patients[0]!.name).toBeTruthy();
  });

  it("has a live queue today, online bookings and months of history", () => {
    const d = buildDemoPractice(input);
    const s = demoDayStats(d, today);
    expect(s.total).toBe(13);
    expect(s.checked).toBeGreaterThan(0);
    expect(s.waiting).toBeGreaterThan(0);
    expect(s.online).toBeGreaterThan(0);
    expect(s.collected).toBeGreaterThan(0);
    expect(demoQueue(d, addDays(today, 1)).every((r) => r.source === "online" && r.status === "waiting")).toBe(true);
    expect(demoTransactions(d, "year", "2026").series.filter((m) => m.collected > 0).length).toBeGreaterThanOrEqual(4);
    expect(d.desk).toHaveLength(2);
  });

  it("keeps only the non-medical patient fields", () => {
    const p = buildDemoPractice(input).patients[0]!;
    expect(Object.keys(p).sort()).toEqual(["address", "age", "gender", "id", "name", "no", "phone"]);
  });

  it("gives the next token and the fee of the visit type", () => {
    const d = buildDemoPractice(input);
    const before = demoQueue(d, today).length;
    const { data, row } = demoAddVisit(d, { patient: { name: "Test Patient", age: 40 }, day: today, type: "Consultation", fee: 500, paidNow: 200, mode: "upi" }, { today, by: "Reception" });
    expect(row.token).toBe(before + 1);
    expect(row.status).toBe("waiting");
    expect(row.paid).toBe(200);
    expect(row.balance).toBe(300);
    expect(demoQueue(data, today)).toHaveLength(before + 1);
    expect(() => demoAddVisit(d, { patient: { name: "Late" }, day: addDays(today, -1) }, { today, by: "x" })).toThrow(/today or a later date/);
  });

  it("locks checked visits for the reception, like the server", () => {
    const d = buildDemoPractice(input);
    const checked = demoQueue(d, today).find((r) => r.status === "checked")!;
    expect(() => demoSetStatus(d, checked.id, "waiting", "desk", today)).toThrow(/reception/);
    expect(() => demoRemoveVisit(d, checked.id, "desk", today)).toThrow(/reception/);
    expect(demoSetStatus(d, checked.id, "waiting", "owner", today).row.status).toBe("waiting");
    const old = d.visits.find((v) => v.status === "checked" && v.day < addDays(today, -10))!;
    expect(() => demoSetStatus(d, old.id, "cancelled", "owner", today)).toThrow(/days after the visit/);
  });

  it("never lets a fee drop below what was paid, or a payment go above what is due", () => {
    const d = buildDemoPractice(input);
    const paid = d.visits.find((v) => v.paid > 0 && v.status !== "cancelled")!;
    expect(() => demoUpdateVisit(d, paid.id, { fee: paid.paid - 1 })).toThrow(/already paid/);
    const waiting = demoQueue(d, today).find((r) => r.status === "waiting" && r.balance > 0)!;
    expect(() => demoAddPayment(d, waiting.id, waiting.balance + 1, "cash", { today, by: "x" })).toThrow(/is due/);
    const { data, row } = demoAddPayment(d, waiting.id, waiting.balance, "cash", { today, by: "x" });
    expect(row.balance).toBe(0);
    expect(demoDayStats(data, today).collected).toBe(demoDayStats(d, today).collected + waiting.balance);
  });

  it("finds patients by number, mobile or name, and shows their visits", () => {
    const d = buildDemoPractice(input);
    const p = d.patients[3]!;
    expect(demoSearch(d, `P-${p.no}`).map((r) => r.id)).toContain(p.id);
    expect(demoSearch(d, p.phone!.slice(2, 8)).map((r) => r.id)).toContain(p.id);
    expect(demoSearch(d, p.name.split(" ")[0]!.slice(0, 3)).length).toBeGreaterThan(0);
    expect(demoHistory(d, p.id)!.visits.length).toBeGreaterThan(0);
  });

  it("adds up transactions the same way as the report: income on the day money came in", () => {
    const d = buildDemoPractice(input);
    const month = demoTransactions(d, "month", today.slice(0, 7));
    expect(month.series.reduce((n, s) => n + s.collected, 0)).toBe(month.totals.collected);
    expect(month.byMode.reduce((n, m) => n + m.amount, 0)).toBe(month.totals.collected);
    const dues = demoDues(d);
    const allDue = d.visits.filter((v) => v.status !== "cancelled" && v.fee > v.paid);
    expect(dues.count).toBe(allDue.length);
    expect(dues.total).toBe(allDue.reduce((n, v) => n + v.fee - v.paid, 0));
    expect(dues.rows.length).toBe(Math.min(50, allDue.length));
    expect(normalizeDemoPeriod("month", "bad", today)).toEqual({ period: "month", value: "2026-12" });
  });

  it("gives clinics a doctor on each visit and hospital visit types to hospitals", () => {
    const d = buildDemoPractice({ practice: "demo:hospital:x", name: "Demo Hospital", hospital: true, doctors: ["Dr. A", "Dr. B"], today });
    expect(d.visitTypes[0]!.name).toBe("OPD consultation");
    expect(demoQueue(d, today).every((r) => r.doctorName === "Dr. A" || r.doctorName === "Dr. B")).toBe(true);
  });
});
