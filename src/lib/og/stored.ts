import "server-only";
import { cardStoreEnabled, ogKey, readStoredCard, storeCard } from "@/lib/cards/store";

/**
 * A site's share image (the WhatsApp / social link preview), kept in the card
 * store like its visiting cards: drawn once per change of what it shows, then
 * fetched. Drawing takes up to a second of CPU and every deployment starts
 * with an empty page cache, so at thousands of sites redrawing them after each
 * deploy would add up to hours.
 */
export async function storedOgImage(owner: string, inputs: unknown, draw: () => Response | Promise<Response>): Promise<Response> {
  const on = cardStoreEnabled();
  const key = on ? ogKey(inputs) : "";
  let bytes = on ? await readStoredCard(owner, "og.png", key) : null;
  if (!bytes) {
    bytes = await (await draw()).arrayBuffer();
    if (on) await storeCard(owner, "og.png", key, bytes);
  }
  return new Response(bytes, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
}

/** No live site at this address: a plain 404, never a drawn placeholder (any made-up address would cost a render). */
export const noOgImage = () => new Response("Not found", { status: 404 });
