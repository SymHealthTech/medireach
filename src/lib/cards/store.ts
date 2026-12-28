import "server-only";
import { createHash } from "node:crypto";
import { connectToDatabase } from "@/lib/db";
import { deleteCardFile, uploadCardFile } from "@/lib/integrations/cloudinary";
import { CardFileRecord } from "@/models/CardFileRecord";
import fingerprint from "./fingerprint.json";
import type { CardFile } from "./render";

/**
 * Drawn visiting-card files, kept on Cloudinary.
 *
 * Drawing a card costs seconds of CPU (phone.png ~6 s), and Vercel starts
 * every deployment with an empty ISR cache. So each published card file is
 * drawn once per change of the card and stored: later requests (any host,
 * any deployment) fetch the stored bytes, which costs network time, not CPU.
 *
 * A stored file is used only while its key matches: the hash of the card's
 * data (CardSource.inputs) and the card-design fingerprint (scripts/card-
 * fingerprint.mjs). So editing a site, or changing a card design, redraws
 * that card on its next request; nothing is drawn until someone asks.
 *
 * Only production stores cards (CARD_STORE=1 turns it on elsewhere, =0 off):
 * dev and preview deployments draw directly, so they never touch the live
 * store. Any store failure falls back to drawing: a card always downloads.
 */

/** Where stored cards live: one namespace per environment. */
const STORE_ENV = process.env.VERCEL_ENV ?? "local";

export function cardStoreEnabled(): boolean {
  if (process.env.CARD_STORE === "0") return false;
  return process.env.CARD_STORE === "1" || process.env.VERCEL_ENV === "production";
}

/** The key a stored file must match: card data + design fingerprint + file. */
export function cardKey(inputs: unknown, file: CardFile): string {
  return createHash("sha256").update(JSON.stringify([fingerprint.hash, file, inputs])).digest("hex").slice(0, 32);
}

/** The key of a site's share image: what it shows + the share-image design fingerprint. */
export function ogKey(inputs: unknown): string {
  return createHash("sha256").update(JSON.stringify([fingerprint.og, inputs])).digest("hex").slice(0, 32);
}

/** Card store owners: one per published doctor / clinic or hospital (built-in samples have their own). */
export const doctorCardOwner = (id: unknown) => `doctor-${String(id)}`;
export const siteCardOwner = (id: unknown) => `site-${String(id)}`;

/** Owner ids become paths: keep them to safe characters. */
const OWNER_RE = /^[a-z0-9-]{1,80}$/;

/** The visiting-card files, and the share image (lib/og/stored.ts). */
type StoredFile = CardFile | "og.png";
const ALL_FILES = ["phone.png", "phone.pdf", "print.png", "print.pdf", "og.png"] as const satisfies readonly StoredFile[];
const recordId = (owner: string, file: StoredFile) => `${STORE_ENV}/${owner}/${file}`;
const publicIdOf = (owner: string, file: StoredFile) => `medireach-portfolio/cards/${STORE_ENV}/${owner}/${file.split(".")[0]}`;

/** The stored bytes, or null when there's no current copy (or the store can't be reached). */
export async function readStoredCard(owner: string, file: StoredFile, key: string): Promise<ArrayBuffer | null> {
  if (!OWNER_RE.test(owner)) return null;
  try {
    await connectToDatabase();
    const rec = await CardFileRecord.findById(recordId(owner, file)).select({ key: 1, url: 1 }).lean();
    if (!rec || rec.key !== key) return null;
    const res = await fetch(rec.url, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch (err) {
    console.error("[card-store] read failed, drawing instead", recordId(owner, file), err);
    return null;
  }
}

/** Keep a freshly drawn file (overwrites the owner's previous copy). Never throws. */
export async function storeCard(owner: string, file: StoredFile, key: string, bytes: ArrayBuffer | Uint8Array): Promise<void> {
  if (!OWNER_RE.test(owner)) return;
  try {
    const ext = file.split(".")[1] as "png" | "pdf";
    const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const url = await uploadCardFile(publicIdOf(owner, file), data, ext);
    await connectToDatabase();
    await CardFileRecord.updateOne({ _id: recordId(owner, file) }, { $set: { key, url, bytes: data.byteLength } }, { upsert: true });
  } catch (err) {
    console.error("[card-store] save failed", recordId(owner, file), err);
  }
}

/**
 * Remove an owner's stored cards (a deleted doctor or site): the Cloudinary
 * files and their records. Never throws: a failure only leaves a few unused
 * files behind, and must not stop the deletion.
 */
export async function deleteStoredCards(owner: string): Promise<void> {
  if (!OWNER_RE.test(owner)) return;
  try {
    await connectToDatabase();
    const records = await CardFileRecord.find({ _id: { $in: ALL_FILES.map((f) => recordId(owner, f)) } }).select({ _id: 1 }).lean();
    for (const rec of records) {
      const file = ALL_FILES.find((f) => rec._id === recordId(owner, f))!;
      try {
        await deleteCardFile(publicIdOf(owner, file), file.endsWith(".pdf") ? "pdf" : "png");
        await CardFileRecord.deleteOne({ _id: rec._id });
      } catch (err) {
        console.error("[card-store] delete failed", rec._id, err);
      }
    }
  } catch (err) {
    console.error("[card-store] delete failed", owner, err);
  }
}
