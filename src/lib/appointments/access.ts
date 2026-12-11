import "server-only";
import { getCurrentAccount } from "@/lib/auth/doctor";
import { getCurrentDesk } from "@/lib/auth/desk";
import { loadPractice, practiceConfig, practiceKey, type Practice, type PracticeConfig } from "@/lib/appointments/practice";

/**
 * Who is acting on a practice's appointment system: its owner (the doctor,
 * or the clinic's/hospital's login) or one of its receptionists. Every
 * appointment action resolves this from the session cookies; the practice
 * key the browser sends is only trusted once a session is found to own it.
 */

export class PracticeAccessError extends Error {
  constructor(message = "Your session has ended. Please log in again.") {
    super(message);
    this.name = "PracticeAccessError";
  }
}

export interface PracticeActor {
  role: "owner" | "desk";
  /** Shown as "added by" on queue entries and payments. */
  name: string;
  practice: Practice;
  config: PracticeConfig;
  /** May enter fees and payments: always the owner; receptionists when allowed in Settings. */
  canFees: boolean;
  deskId?: string;
}

/** The practice keys this owner session may manage. */
export async function ownedPracticeKeys(): Promise<string[]> {
  const me = await getCurrentAccount();
  if (!me) return [];
  return [...(me.doctor ? [practiceKey("doctor", me.doctor._id)] : []), ...me.sites.map((s) => practiceKey("site", s._id))];
}

export async function practiceActor(key: string, opts: { ownerOnly?: boolean } = {}): Promise<PracticeActor> {
  const owned = await ownedPracticeKeys();
  if (owned.includes(key)) {
    const [me, practice, config] = await Promise.all([getCurrentAccount(), loadPractice(key), practiceConfig(key)]);
    if (!practice) throw new PracticeAccessError("This practice no longer exists.");
    return { role: "owner", name: me?.doctor && practice.kind === "doctor" ? "Doctor" : "Owner", practice, config, canFees: true };
  }
  if (opts.ownerOnly) throw new PracticeAccessError();
  const desk = await getCurrentDesk();
  if (desk && desk.practice.key === key) {
    const config = await practiceConfig(key);
    return { role: "desk", name: desk.name, practice: desk.practice, config, canFees: config.deskFees, deskId: desk.id };
  }
  throw new PracticeAccessError();
}
