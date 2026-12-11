import type { AppointmentSource, AppointmentStatus, PatientGender, PaymentMode, VisitType } from "@/lib/appointments/constants";

/** Plain, serialisable rows passed from the server to the dashboard's client components. */

export interface PatientRow {
  id: string;
  no: number;
  name: string;
  /** Today's age, worked out from the age given and when it was given. */
  age?: number;
  gender?: PatientGender;
  address?: string;
  phone?: string;
  visits: number;
  lastVisitDay?: string;
}

export interface PaymentRow {
  id: string;
  amount: number;
  mode: PaymentMode;
  day: string;
  by?: string;
}

export interface QueueRow {
  id: string;
  token: number;
  day: string;
  type?: string;
  doctorName?: string;
  preferredTime?: string;
  status: AppointmentStatus;
  source: AppointmentSource;
  fee: number;
  paid: number;
  balance: number;
  payments: PaymentRow[];
  createdBy?: string;
  createdAt: string;
  patient: PatientRow;
}

/** What the queue screen may do, from the signed-in role and the practice settings. */
export interface QueuePermissions {
  role: "owner" | "desk";
  /** Mark checked / unchecked: the doctor (owner) only. */
  canCheck: boolean;
  /** See and enter fees and payments. */
  canFees: boolean;
}

export interface QueueContext {
  practice: string;
  practiceName: string;
  visitTypes: VisitType[];
  doctors: string[];
  permissions: QueuePermissions;
}

export interface TotalsRow {
  /** "2026-12-11", "2026-12", "2026" or "all". */
  key: string;
  visits: number;
  patients: number;
  fees: number;
  /** Fees still unpaid on these visits. */
  balance: number;
  /** Money received in this period (income), including old balances paid now. */
  collected: number;
}

export interface TransactionsData {
  period: "day" | "month" | "year" | "all";
  value: string;
  totals: TotalsRow;
  /** Per day (month view), per month (year view) or per year (all time). */
  series: TotalsRow[];
  byMode: { mode: PaymentMode; amount: number }[];
  byType: { type: string; visits: number; fees: number }[];
}

export interface DueRow {
  id: string;
  day: string;
  token: number;
  patient: { id: string; no: number; name: string; phone?: string };
  type?: string;
  fee: number;
  paid: number;
  balance: number;
}
