import "server-only";
import { CARD_FILES, cardFileName, cardPdfFromPng, type CardFile, type CardSource } from "./render";
import { cardKey, cardStoreEnabled, readStoredCard, storeCard } from "./store";

/**
 * The bytes of one card file. With `owner` (published sites and the built-in
 * samples) the file comes from the card store when it is current, else it is
 * drawn once and stored. A PDF is made from the card's PNG, itself taken from
 * the store when possible, so the card is drawn at most once per variant.
 */
export async function cardFileBytes(source: CardSource, file: CardFile, owner?: string): Promise<ArrayBuffer | Uint8Array> {
  const { type, variant } = CARD_FILES[file];
  const store = owner && cardStoreEnabled() ? owner : undefined;
  const key = store ? cardKey(source.inputs, file) : "";
  if (store) {
    const stored = await readStoredCard(store, file, key);
    if (stored) return stored;
  }
  const bytes =
    type === "application/pdf"
      ? await cardPdfFromPng(source, toArrayBuffer(await cardFileBytes(source, `${variant}.png`, owner)), variant)
      : await source.png(variant);
  if (store) await storeCard(store, file, key, bytes);
  return bytes;
}

function toArrayBuffer(b: ArrayBuffer | Uint8Array): ArrayBuffer {
  return b instanceof Uint8Array ? (b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer) : b;
}

/**
 * The download response for one card file. Pass `owner` for public cards
 * (stored, see above); staff previews of drafts leave it out and are drawn fresh.
 */
export async function cardFileResponse(
  source: CardSource,
  file: CardFile,
  opts: { cacheControl: string; download: boolean; owner?: string },
): Promise<Response> {
  const body = await cardFileBytes(source, file, opts.owner);
  return new Response(body as BodyInit, {
    headers: {
      "Content-Type": CARD_FILES[file].type,
      "Cache-Control": opts.cacheControl,
      "X-Robots-Tag": "noindex",
      "Content-Disposition": `${opts.download ? "attachment" : "inline"}; filename="${cardFileName(source, file)}"`,
    },
  });
}
