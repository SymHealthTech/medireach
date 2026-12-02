"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { sendSiteInquiryAction } from "@/app/site-inquiry-actions";
import { cn } from "@/lib/cn";
import { INQUIRY_NOTE_MAX, INQUIRY_TIME_LABEL, INQUIRY_TIMES, PRIVACY_URL, type InquiryFormState } from "@/lib/inquiries";

const field =
  "block w-full rounded-xl border border-bc-line bg-white px-4 py-3 text-[15px] text-bc-text shadow-[inset_0_1px_2px_rgb(14_42_90/0.04)] outline-none transition placeholder:text-bc-muted/60 focus:border-bc-blue focus:ring-4 focus:ring-bc-blue/15 aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-500/10";
const label = "mb-1.5 block text-sm font-semibold text-bc-navy";

function todayIST() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

/**
 * Appointment request form for a clinic/hospital site (Bright Care design).
 * Posts to `sendSiteInquiryAction`; the clinic gets it by email and in the
 * owner's account. "Book appointment" on a doctor's card picks that doctor
 * here (`bc:pick-doctor` event). Asks for a call back, never promises a slot.
 */
export function SiteAppointmentForm({
  siteId,
  siteName,
  doctors,
  noun = "clinic",
}: {
  siteId: string;
  siteName: string;
  doctors: { name: string; specialty?: string }[];
  /** "clinic" or "hospital", for the wording. */
  noun?: "clinic" | "hospital";
}) {
  const [state, action, pending] = useActionState<InquiryFormState, FormData>(sendSiteInquiryAction, {});
  const [minDate, setMinDate] = useState<string>();
  const doctorSelect = useRef<HTMLSelectElement>(null);
  const done = useRef<HTMLDivElement>(null);
  useEffect(() => setMinDate(todayIST()), []);
  useEffect(() => {
    // Uncontrolled like the other fields, so React's reset after a failed submit keeps the choice (defaultValue).
    const pick = (e: Event) => {
      if (doctorSelect.current) doctorSelect.current.value = String((e as CustomEvent).detail ?? "");
    };
    window.addEventListener("bc:pick-doctor", pick);
    return () => window.removeEventListener("bc:pick-doctor", pick);
  }, []);
  useEffect(() => {
    if (state.ok) done.current?.focus();
  }, [state.ok]);

  if (state.ok) {
    return (
      <div ref={done} tabIndex={-1} role="status" className="cm-rise flex flex-col items-center px-4 py-12 text-center outline-none">
        <span className="relative flex size-16 items-center justify-center rounded-full bg-bc-mint-soft text-bc-mint">
          <span aria-hidden className="bc-ping absolute inset-0 rounded-full bg-bc-mint/25" />
          <CheckCircle2 className="relative size-8" strokeWidth={2} />
        </span>
        <h3 className="mt-5 text-2xl font-extrabold text-bc-navy">Request sent</h3>
        <p className="mt-2 max-w-sm text-bc-muted">
          {state.demo
            ? `This is a demo website, so nothing was sent. On a real site the ${noun} gets your request by email and in its dashboard straight away.`
            : `Thank you. ${siteName} will call you back to confirm a time.`}
        </p>
        <p className="mt-4 text-sm text-bc-muted">For anything urgent, please call the {noun} directly.</p>
      </div>
    );
  }

  const v = state.values ?? {};
  const err = state.fieldErrors ?? {};
  const invalid = (k: string) => (err[k] ? { "aria-invalid": true as const, "aria-describedby": `bc-err-${k}` } : {});
  const Err = ({ k }: { k: string }) =>
    err[k] ? (
      <p id={`bc-err-${k}`} className="mt-1.5 text-sm font-medium text-red-600">
        {err[k]}
      </p>
    ) : null;

  return (
    <form action={action} noValidate className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="siteId" value={siteId} />
      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <label htmlFor="bc-name" className={label}>
          Full name <span className="text-red-500">*</span>
        </label>
        <input id="bc-name" name="name" required autoComplete="name" defaultValue={v.name} placeholder="Patient's name" className={field} {...invalid("name")} />
        <Err k="name" />
      </div>
      <div>
        <label htmlFor="bc-phone" className={label}>
          Mobile number <span className="text-red-500">*</span>
        </label>
        <input id="bc-phone" name="phone" required type="tel" inputMode="tel" autoComplete="tel" defaultValue={v.phone} placeholder="10-digit mobile" className={field} {...invalid("phone")} />
        <Err k="phone" />
      </div>
      <div>
        <label htmlFor="bc-email" className={label}>
          Email <span className="font-normal text-bc-muted">(optional)</span>
        </label>
        <input id="bc-email" name="email" type="email" autoComplete="email" defaultValue={v.email} placeholder="you@example.com" className={field} {...invalid("email")} />
        <Err k="email" />
      </div>
      <div>
        <label htmlFor="bc-doctor" className={label}>
          Doctor
        </label>
        {/* Selects don't pick up a new defaultValue after React resets the form on an error, so they remount with what was sent. */}
        <select key={`d-${v.doctorName ?? ""}`} ref={doctorSelect} id="bc-doctor" name="doctorName" defaultValue={v.doctorName ?? ""} className={field}>
          <option value="">Any available doctor</option>
          {doctors.map((d) => (
            <option key={d.name} value={d.name}>
              {d.name}
              {d.specialty ? ` · ${d.specialty}` : ""}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="bc-date" className={label}>
          Preferred date
        </label>
        <input id="bc-date" name="preferredDate" type="date" min={minDate} defaultValue={v.preferredDate} className={field} {...invalid("preferredDate")} />
        <Err k="preferredDate" />
      </div>
      <div>
        <label htmlFor="bc-time" className={label}>
          Preferred time
        </label>
        <select key={`t-${v.preferredTime ?? ""}`} id="bc-time" name="preferredTime" defaultValue={v.preferredTime || ""} className={field}>
          <option value="">No preference</option>
          {INQUIRY_TIMES.filter((t) => t !== "any").map((t) => (
            <option key={t} value={t}>
              {INQUIRY_TIME_LABEL[t]}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="bc-message" className={label}>
          Note for the {noun} (optional)
        </label>
        <textarea
          id="bc-message"
          name="message"
          rows={3}
          maxLength={INQUIRY_NOTE_MAX}
          defaultValue={v.message}
          placeholder="e.g. first visit, or a question about timings. Please don't share medical reports or details here."
          className={cn(field, "resize-y")}
          {...invalid("message")}
        />
        <Err k="message" />
      </div>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-sm text-bc-muted">
          <input type="checkbox" name="consent" required className="mt-0.5 size-4 shrink-0 accent-[var(--color-bc-blue)]" {...invalid("consent")} />
          <span>
            I agree that the {noun} may call or message me about this request. My details are shared only with {siteName}, and are stored by
            MediReach, which hosts this website (
            <a href={PRIVACY_URL} target="_blank" rel="noopener" className="underline underline-offset-2">
              privacy policy
            </a>
            ).
          </span>
        </label>
        <Err k="consent" />
      </div>

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 sm:col-span-2">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-bc-muted">Not for emergencies. In an emergency, call 108 or go to the nearest hospital.</p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-bc-coral px-7 font-bold text-white shadow-[0_16px_30px_-14px_rgb(244_93_72/0.9)] transition hover:-translate-y-0.5 hover:bg-bc-coral-2 disabled:translate-y-0 disabled:opacity-70"
        >
          {pending ? <Loader2 aria-hidden className="size-5 animate-spin" /> : <Send aria-hidden className="size-[18px]" strokeWidth={2} />}
          {pending ? "Sending…" : "Request appointment"}
        </button>
      </div>
    </form>
  );
}
