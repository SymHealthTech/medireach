import { join } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import sharp from "sharp";
import { PDFDocument } from "pdf-lib";

/**
 * The card store (src/lib/cards/store.ts): each card file is drawn once per
 * change of the card, kept on Cloudinary, and fetched from there afterwards,
 * so card downloads cost no CPU however many sites, visits or deployments.
 * Cloudinary is faked here: uploads land in a Map, fetch reads from it.
 */

const cloud = new Map<string, Uint8Array>();
const destroyed: string[] = [];
let uploadFails = false;
let deleteFails = false;
vi.mock("@/lib/integrations/cloudinary", () => ({
  deleteCardFile: async (publicId: string, kind: "png" | "pdf") => {
    if (deleteFails) throw new Error("Cloudinary is down");
    destroyed.push(`${kind}:${publicId}`);
  },
  uploadCardFile: async (publicId: string, bytes: Uint8Array, kind: "png" | "pdf") => {
    if (uploadFails) throw new Error("Cloudinary is down");
    const url = `https://res.cloudinary.test/${kind}/${publicId}/${cloud.size}`;
    cloud.set(url, bytes);
    return url;
  },
}));

const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input);
  if (!url.startsWith("https://res.cloudinary.test/")) return realFetch(input, init);
  const bytes = cloud.get(url);
  return bytes ? new Response(bytes as BodyInit) : new Response("gone", { status: 404 });
}) as typeof fetch;

let mongod: MongoMemoryServer;
const { cardFileBytes, cardFileResponse } = await import("@/lib/cards/files");
const { cardKey, cardStoreEnabled, deleteStoredCards, doctorCardOwner } = await import("@/lib/cards/store");
const { CardFileRecord } = await import("@/models/CardFileRecord");
const { connectToDatabase } = await import("@/lib/db");
type CardSource = import("@/lib/cards/render").CardSource;

const tinyPng = await sharp({ create: { width: 4, height: 4, channels: 3, background: "#0E7C7B" } }).png().toBuffer();

/** A card whose drawing is counted (and instant). */
function source(inputs: unknown) {
  const drawn: string[] = [];
  const src: CardSource = {
    stem: "dr-test-card",
    title: "Dr Test – visiting card",
    png: async (variant) => {
      drawn.push(variant);
      return tinyPng.buffer.slice(tinyPng.byteOffset, tinyPng.byteOffset + tinyPng.byteLength) as ArrayBuffer;
    },
    links: () => [],
    inputs,
  };
  return { src, drawn };
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.MONGODB_DB = "medireach_card_store_test";
  process.env.CARD_STORE = "1";
  await connectToDatabase();
}, 120_000);

afterAll(async () => {
  delete process.env.CARD_STORE;
  globalThis.fetch = realFetch;
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  cloud.clear();
  destroyed.length = 0;
  uploadFails = false;
  deleteFails = false;
  await CardFileRecord.deleteMany({});
});

describe("card store", () => {
  it("is on in production only (or when asked)", () => {
    const env = { store: process.env.CARD_STORE, vercel: process.env.VERCEL_ENV };
    delete process.env.CARD_STORE;
    process.env.VERCEL_ENV = "preview";
    expect(cardStoreEnabled()).toBe(false);
    process.env.VERCEL_ENV = "production";
    expect(cardStoreEnabled()).toBe(true);
    process.env.CARD_STORE = "0";
    expect(cardStoreEnabled()).toBe(false);
    process.env.CARD_STORE = env.store;
    if (env.vercel === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = env.vercel;
  });

  it("draws a card once, then serves the stored copy", async () => {
    const { src, drawn } = source({ name: "Dr Test", phone: "1" });
    const first = await cardFileBytes(src, "phone.png", "doctor-abc");
    expect(drawn).toEqual(["phone"]);
    const again = await cardFileBytes(src, "phone.png", "doctor-abc");
    expect(drawn).toEqual(["phone"]); // not drawn again
    expect(new Uint8Array(again as ArrayBuffer)).toEqual(new Uint8Array(first as ArrayBuffer));
    expect(await CardFileRecord.countDocuments()).toBe(1);
  });

  it("makes the PDF from the stored PNG, without drawing again", async () => {
    const { src, drawn } = source({ name: "Dr Test" });
    await cardFileBytes(src, "phone.png", "doctor-abc");
    const pdf = await cardFileBytes(src, "phone.pdf", "doctor-abc");
    expect(drawn).toEqual(["phone"]);
    expect((await PDFDocument.load(pdf)).getPageCount()).toBe(1);
    // Both files stored; a second PDF request draws nothing and builds nothing.
    expect(await CardFileRecord.countDocuments()).toBe(2);
    await cardFileBytes(src, "phone.pdf", "doctor-abc");
    expect(drawn).toEqual(["phone"]);
  });

  it("redraws when the card changes, and overwrites the old copy", async () => {
    await cardFileBytes(source({ name: "Dr Test" }).src, "print.png", "doctor-abc");
    const edited = source({ name: "Dr Test", phone: "new number" });
    await cardFileBytes(edited.src, "print.png", "doctor-abc");
    expect(edited.drawn).toEqual(["print"]);
    expect(await CardFileRecord.countDocuments()).toBe(1);
    expect(cardKey({ a: 1 }, "print.png")).not.toBe(cardKey({ a: 2 }, "print.png"));
    expect(cardKey({ a: 1 }, "print.png")).not.toBe(cardKey({ a: 1 }, "phone.png"));
  });

  it("still serves the card when Cloudinary fails (drawn, not stored)", async () => {
    uploadFails = true;
    const { src, drawn } = source({ name: "Dr Test" });
    const res = await cardFileResponse(src, "print.png", { cacheControl: "x", download: false, owner: "doctor-abc" });
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Disposition")).toBe('inline; filename="dr-test-card-print.png"');
    expect(drawn).toEqual(["print"]);
    expect(await CardFileRecord.countDocuments()).toBe(0);
  });

  it("draws again if the stored file has gone missing", async () => {
    const { src, drawn } = source({ name: "Dr Test" });
    await cardFileBytes(src, "print.png", "doctor-abc");
    cloud.clear();
    await cardFileBytes(src, "print.png", "doctor-abc");
    expect(drawn).toEqual(["print", "print"]);
  });

  it("never stores staff previews (no owner)", async () => {
    const { src, drawn } = source({ name: "Draft" });
    await cardFileBytes(src, "print.png");
    await cardFileBytes(src, "print.png");
    expect(drawn).toEqual(["print", "print"]);
    expect(await CardFileRecord.countDocuments()).toBe(0);
  });
});

describe("share images", () => {
  it("are drawn once per change, then served from the store, and go with the site", async () => {
    const { storedOgImage } = await import("@/lib/og/stored");
    const owner = doctorCardOwner("dddddddddddddddddddddddd");
    let drawn = 0;
    const draw = async () => {
      drawn++;
      return new Response(new Uint8Array(tinyPng));
    };
    const first = await storedOgImage(owner, { name: "Dr Test" }, draw);
    expect(first.headers.get("Content-Type")).toBe("image/png");
    const again = await storedOgImage(owner, { name: "Dr Test" }, draw);
    expect(drawn).toBe(1);
    expect(new Uint8Array(await again.arrayBuffer())).toEqual(new Uint8Array(tinyPng));
    await storedOgImage(owner, { name: "Dr Renamed" }, draw);
    expect(drawn).toBe(2);
    expect(await CardFileRecord.countDocuments()).toBe(1);
    await deleteStoredCards(owner);
    expect(destroyed).toEqual([`png:medireach-portfolio/cards/local/${owner}/og`]);
  });
});

describe("deleting a site", () => {
  it("removes its four stored files and records, and nobody else's", async () => {
    const owner = doctorCardOwner("aaaaaaaaaaaaaaaaaaaaaaaa");
    const { src } = source({ name: "Dr Gone" });
    for (const f of ["phone.png", "phone.pdf", "print.png", "print.pdf"] as const) await cardFileBytes(src, f, owner);
    await cardFileBytes(source({ name: "Dr Stays" }).src, "print.png", "doctor-bbbbbbbbbbbbbbbbbbbbbbbb");
    expect(await CardFileRecord.countDocuments()).toBe(5);

    await deleteStoredCards(owner);
    expect(destroyed.sort()).toEqual(
      [
        `pdf:medireach-portfolio/cards/local/${owner}/phone`,
        `pdf:medireach-portfolio/cards/local/${owner}/print`,
        `png:medireach-portfolio/cards/local/${owner}/phone`,
        `png:medireach-portfolio/cards/local/${owner}/print`,
      ].sort(),
    );
    expect(await CardFileRecord.countDocuments()).toBe(1); // the other doctor's card stays
  });

  it("never throws when Cloudinary fails (the deletion goes on)", async () => {
    const owner = doctorCardOwner("cccccccccccccccccccccccc");
    await cardFileBytes(source({ name: "Dr X" }).src, "print.png", owner);
    deleteFails = true;
    await expect(deleteStoredCards(owner)).resolves.toBeUndefined();
    expect(await CardFileRecord.countDocuments()).toBe(1); // kept, so a later cleanup can find it
  });
});

describe("card-design fingerprint", () => {
  it("is current: run `npm run cards:fingerprint` after changing a card design, the renderer or the fonts", async () => {
    const { computeCardFingerprint, FINGERPRINT_FILE } = await import("../scripts/card-fingerprint.mjs");
    const src = join(__dirname, "..", "src");
    const committed = (await import("@/lib/cards/fingerprint.json")).default;
    expect(computeCardFingerprint(src)).toEqual(committed);
    expect(FINGERPRINT_FILE).toBe("lib/cards/fingerprint.json");
  });
});
