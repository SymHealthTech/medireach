"use client";

import { GENDER_LABEL, LIMITS, PATIENT_GENDERS, type PatientGender } from "@/lib/appointments/constants";
import { dash } from "@/components/dashboard/prefs";
import { cn } from "@/lib/cn";

export interface PatientDraft {
  name: string;
  age: string;
  gender: PatientGender | "";
  address: string;
  phone: string;
}

export const emptyPatient: PatientDraft = { name: "", age: "", gender: "", address: "", phone: "" };

/** The only patient details we keep: name, mobile, age, gender and a short address. */
export function PatientFields({ value, onChange, autoFocus }: { value: PatientDraft; onChange: (v: PatientDraft) => void; autoFocus?: boolean }) {
  const set = (k: keyof PatientDraft) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [k]: e.target.value });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block space-y-1.5 sm:col-span-2">
        <span className={dash.label}>
          Patient name <span className="text-clay-text">*</span>
        </span>
        <input value={value.name} onChange={set("name")} required maxLength={LIMITS.nameMax} autoFocus={autoFocus} autoComplete="off" className={dash.input} placeholder="Full name" />
      </label>
      <label className="block space-y-1.5">
        <span className={dash.label}>Mobile</span>
        <input value={value.phone} onChange={set("phone")} inputMode="tel" maxLength={14} autoComplete="off" className={dash.input} placeholder="10-digit mobile" />
      </label>
      <label className="block space-y-1.5">
        <span className={dash.label}>Age (years)</span>
        <input value={value.age} onChange={set("age")} inputMode="numeric" maxLength={3} autoComplete="off" className={dash.input} placeholder="e.g. 34" />
      </label>
      <fieldset className="space-y-1.5">
        <legend className={dash.label}>Gender</legend>
        <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-[10px] border border-line bg-paper p-1">
          {PATIENT_GENDERS.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={value.gender === g}
              onClick={() => onChange({ ...value, gender: value.gender === g ? "" : g })}
              className={cn("h-9 rounded-lg text-sm font-semibold transition", value.gender === g ? "bg-lagoon text-white shadow-soft dark:text-paper" : "text-body/75 hover:bg-muted")}
            >
              {GENDER_LABEL[g]}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="block space-y-1.5">
        <span className={dash.label}>Short address</span>
        <input value={value.address} onChange={set("address")} maxLength={LIMITS.addressMax} autoComplete="off" className={dash.input} placeholder="Area or village" />
      </label>
    </div>
  );
}

export function patientPayload(v: PatientDraft) {
  return { name: v.name, age: v.age, gender: v.gender, address: v.address, phone: v.phone };
}
