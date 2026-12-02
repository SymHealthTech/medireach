import QRCode from "qrcode";
import { CheckCircle2, MessageSquareText, Smartphone } from "lucide-react";
import { WhatsAppIcon } from "@/components/marketing/WhatsAppLink";
import { displayPhone, upiLink, type PaymentDetails } from "@/lib/payments/upi";

/**
 * "Approve and pay" at the end of a private preview (no payment gateway): the
 * setup amount, a UPI QR with the amount filled in, our UPI ID and phone
 * number, and WhatsApp buttons to approve (and send the payment screenshot) or
 * ask for changes. We publish once the payment is received.
 */

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const wa = (number: string | undefined, text: string) => `https://wa.me/${(number ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

export async function PreviewApproval({
  name,
  uid,
  what,
  amount,
  payment,
  whatsappNumber,
}: {
  name: string;
  uid?: string;
  what: string;
  amount: number;
  payment: PaymentDetails;
  whatsappNumber?: string;
}) {
  const ref = uid ? `${name} (${uid})` : name;
  const upi = payment.upiId ? upiLink({ upiId: payment.upiId, upiName: payment.upiName, amount, note: `MediReach setup ${uid ?? ""}`.trim() }) : "";
  const qr = upi ? await QRCode.toString(upi, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#0A3F3F", light: "#FFFFFF" } }) : "";
  const approveText = `Hi, I approve the preview of my ${what}: ${ref}. I have paid ${rupees(amount)} by UPI and am sending the payment screenshot.`;
  const changesText = `Hi, I'd like some changes to the preview of my ${what}: ${ref}.`;

  const steps = [
    "Check your website above and your visiting card. Want something changed? Tell us on WhatsApp and we send you a new preview.",
    `Happy with it? Pay the setup amount of ${rupees(amount)} by UPI: scan the QR code with any UPI app, or pay our UPI ID or number.`,
    "Tap “Approve on WhatsApp” and send us the payment screenshot.",
    "We publish your website once the payment is received, and send you its live link, your website UID and your login.",
  ];

  return (
    <section id="approve" aria-labelledby="approve-title" className="scroll-mt-4 border-t border-line bg-mint px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <h2 id="approve-title" className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Approve and pay to go live
        </h2>
        <p className="mt-2 max-w-2xl text-body/85">Your website is not live yet. Nothing goes live until you approve it and the setup payment is received.</p>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[auto_1fr]">
          <ol className="space-y-4">
            {steps.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-semibold text-marigold">{i + 1}</span>
                <span className="pt-1 text-body">{s}</span>
              </li>
            ))}
          </ol>

          {/* Spans both rows on large screens; on phones it comes before the buttons (pay, then approve). */}
          <div className="rounded-2xl bg-surface p-5 text-center shadow-soft ring-1 ring-ink/5 lg:row-span-2">
            <p className="text-sm text-muted-foreground">Setup payment</p>
            <p className="font-display text-4xl font-semibold text-ink">{rupees(amount)}</p>
            {qr && (
              <>
                <div className="mx-auto mt-4 w-56 max-w-full [&_svg]:h-auto [&_svg]:w-full" role="img" aria-label={`UPI QR code to pay ${rupees(amount)}`} dangerouslySetInnerHTML={{ __html: qr }} />
                <p className="mt-2 text-xs text-muted-foreground">Scan with Google Pay, PhonePe, Paytm, BHIM or your bank&apos;s app.</p>
                <a
                  href={upi}
                  className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-ink px-4 text-sm font-semibold text-paper hover:bg-ink-700 lg:hidden"
                >
                  <Smartphone className="size-4" aria-hidden /> Pay in a UPI app
                </a>
              </>
            )}
            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-left text-sm">
              {payment.upiId && (
                <div>
                  <dt className="text-muted-foreground">UPI ID</dt>
                  <dd className="break-all font-semibold text-ink">{payment.upiId}</dd>
                </div>
              )}
              {payment.upiName && (
                <div>
                  <dt className="text-muted-foreground">Paying to</dt>
                  <dd className="font-semibold text-ink">{payment.upiName}</dd>
                </div>
              )}
              {payment.paymentPhone && (
                <div>
                  <dt className="text-muted-foreground">PhonePe / Google Pay number</dt>
                  <dd className="font-semibold text-ink">{displayPhone(payment.paymentPhone)}</dd>
                </div>
              )}
            </dl>
            <p className="mt-4 flex items-start gap-2 text-left text-xs text-muted-foreground">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden />
              Pay only to the details shown here. We never ask for card details, OTPs or passwords.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={wa(whatsappNumber, approveText)}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-[#1f8f4e] px-5 font-semibold text-white hover:bg-[#187a42]"
            >
              <WhatsAppIcon className="size-5" /> Approve on WhatsApp
            </a>
            <a
              href={wa(whatsappNumber, changesText)}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] border border-ink/20 bg-surface px-5 font-semibold text-ink hover:border-ink"
            >
              <MessageSquareText className="size-5" aria-hidden /> Ask for changes
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
