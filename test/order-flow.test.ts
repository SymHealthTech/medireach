import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

beforeAll(() => {
  process.env.AUTH_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
});

const { createPreviewToken, readPreviewToken } = await import("@/lib/preview-link");
const { displayPhone, hasPaymentDetails, paymentLines, setupPriceKey, upiLink } = await import("@/lib/payments/upi");
const { intakeSubmittedEmail } = await import("@/lib/intake/emails");
const marketing = await import("@/content/marketing");
const { inquirySchema, INQUIRY_NOTE_MAX } = await import("@/lib/inquiries");

/**
 * The order journey without a payment gateway: form → confirmation email
 * (24 to 48 hours) → preview link with UPI details → approve on WhatsApp and
 * pay → publish. And the copy that promises it stays consistent.
 */

describe("preview links with a setup amount", () => {
  const id = "6b01b9b28bd1e3cec19cfe6c";
  it("carries the amount when sent with one, and nothing otherwise", async () => {
    expect(await readPreviewToken(await createPreviewToken({ kind: "site", id, amount: 2999 }))).toEqual({ kind: "site", id, amount: 2999 });
    expect(await readPreviewToken(await createPreviewToken({ kind: "doctor", id }))).toEqual({ kind: "doctor", id });
  });
});

describe("UPI payment details", () => {
  it("builds a UPI link with the payee, amount and note", () => {
    const link = upiLink({ upiId: "symhealth@okhdfcbank", upiName: "Sym HealthTech", amount: 1999, note: "MediReach setup MR-D-0001" });
    expect(link.startsWith("upi://pay?")).toBe(true);
    const q = new URLSearchParams(link.slice("upi://pay?".length));
    expect(Object.fromEntries(q)).toEqual({ pa: "symhealth@okhdfcbank", pn: "Sym HealthTech", am: "1999.00", cu: "INR", tn: "MediReach setup MR-D-0001" });
    expect(link).not.toContain("+");
  });

  it("asks for payment only when a UPI ID or number is saved", () => {
    expect(hasPaymentDetails({})).toBe(false);
    expect(hasPaymentDetails({ paymentPhone: "919812345678" })).toBe(true);
    expect(paymentLines({}, 1999)).toEqual([]);
    const lines = paymentLines({ upiId: "a@ybl", upiName: "Sym HealthTech", paymentPhone: "919812345678" }, 2999);
    expect(lines[0]).toBe("Setup payment: ₹2,999");
    expect(lines).toContain("UPI ID: a@ybl (Sym HealthTech)");
    expect(lines).toContain("PhonePe / Google Pay: 98123 45678");
    expect(displayPhone("9812345678")).toBe("98123 45678");
  });

  it("picks the setup price by kind and plan", () => {
    expect(setupPriceKey("doctor", "doctor")).toBe("doctorSetup");
    expect(setupPriceKey("doctor", "doctor_addon")).toBe("doctorAddon");
    expect(setupPriceKey("clinic")).toBe("clinicSetup");
    expect(setupPriceKey("hospital")).toBe("hospitalSetup");
  });
});

describe("form submitted email", () => {
  it("confirms the submission, promises a reply in 24 to 48 hours and explains preview, payment and publishing", () => {
    const e = intakeSubmittedEmail({ name: "Dr. Asha Rao", email: "asha@example.com", ref: "MR-F-0042", kindLabel: "Doctor website" });
    expect(e.subject).toBe("Your MediReach form is submitted (MR-F-0042)");
    for (const body of [e.text, e.html]) {
      expect(body).toContain("submitted successfully");
      expect(body).toContain("within 24 to 48 hours");
      expect(body).toMatch(/UPI QR code/);
      expect(body).toMatch(/approve it on WhatsApp/);
      expect(body).toMatch(/publish your website once the payment is received/);
    }
  });
});

describe("marketing copy", () => {
  const copy = marketing.allMarketingCopy();
  it("promises 24 to 48 hours everywhere, never 24 hours alone or 48 hours alone", () => {
    for (const s of copy) {
      expect(s, s).not.toMatch(/\b(?:in|within) 24 hours\b|ready in 24 hours|\bin 48 hours\b/i);
    }
    expect(copy.some((s) => /24 to 48 hours/.test(s))).toBe(true);
  });

  it("never names a single city", () => {
    for (const s of copy) expect(s, s).not.toMatch(/\bPune\b/);
  });

  it("explains ordering and paying in the FAQ and the four how-it-works steps", () => {
    expect(marketing.HOW_IT_WORKS.steps.map((s) => s.title)).toEqual(["Fill the online form", "We review and design it", "Check your preview, then pay", "Your website goes live"]);
    expect(marketing.FAQ.items.some((f) => /order and pay/.test(f.q))).toBe(true);
  });
});

describe("appointment requests collect little", () => {
  it("keeps the optional note short", () => {
    const base = { doctorId: "x", name: "Meera K", phone: "9876543210", consent: "on" };
    expect(inquirySchema.safeParse({ ...base, message: "a".repeat(INQUIRY_NOTE_MAX) }).success).toBe(true);
    expect(inquirySchema.safeParse({ ...base, message: "a".repeat(INQUIRY_NOTE_MAX + 1) }).success).toBe(false);
  });
});
