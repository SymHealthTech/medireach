import type { PriceKey } from "@/lib/constants";

/**
 * Paying for a website without a payment gateway: after checking their
 * preview, the doctor pays by UPI (QR or our phone number) and confirms on
 * WhatsApp; the super admin records the payment and publishes. Pure helpers,
 * shared by the preview page, the preview message and tests.
 */

export interface PaymentDetails {
  upiId?: string;
  upiName?: string;
  /** Digits with country code (Settings), e.g. 919812345678. */
  paymentPhone?: string;
}

/** True when there is anything to pay to. */
export const hasPaymentDetails = (p: PaymentDetails) => Boolean(p.upiId || p.paymentPhone);

/** "919812345678" → "98123 45678" (10-digit Indian numbers), else as stored. */
export function displayPhone(digits?: string): string {
  const d = (digits ?? "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
  return d.length === 10 ? `${d.slice(0, 5)} ${d.slice(5)}` : d;
}

/**
 * UPI deep link (NPCI "upi://pay"): opens any UPI app with the payee, the
 * amount and a note filled in. The same string is encoded in the QR code.
 */
export function upiLink({ upiId, upiName, amount, note }: { upiId: string; upiName?: string; amount?: number; note?: string }): string {
  const q = new URLSearchParams({ pa: upiId });
  if (upiName) q.set("pn", upiName);
  if (amount && amount > 0) q.set("am", amount.toFixed(2));
  q.set("cu", "INR");
  if (note) q.set("tn", note.slice(0, 50));
  // UPI apps expect %20 for spaces, not "+".
  return `upi://pay?${q.toString().replace(/\+/g, "%20")}`;
}

/** The setup price that applies to a site, by its kind and plan. */
export function setupPriceKey(kind: "doctor" | "clinic" | "hospital", plan?: string): PriceKey {
  if (kind === "clinic") return "clinicSetup";
  if (kind === "hospital") return "hospitalSetup";
  // Doctors joining through their clinic or hospital (and the v1 "hospital" doctor plan) pay the add-on price.
  return plan === "doctor_addon" || plan === "hospital" ? "doctorAddon" : "doctorSetup";
}

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Lines for the preview message (WhatsApp / email text): amount and how to pay. */
export function paymentLines(p: PaymentDetails, amount?: number): string[] {
  if (!hasPaymentDetails(p)) return [];
  return [
    amount ? `Setup payment: ${rupees(amount)}` : "Setup payment",
    ...(p.upiId ? [`UPI ID: ${p.upiId}${p.upiName ? ` (${p.upiName})` : ""}`] : []),
    ...(p.paymentPhone ? [`PhonePe / Google Pay: ${displayPhone(p.paymentPhone)}`] : []),
    "The preview page has a QR code you can scan with any UPI app.",
  ];
}
