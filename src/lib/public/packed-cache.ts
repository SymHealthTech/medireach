import "server-only";
import { gunzipSync, gzipSync } from "node:zlib";
import { cache } from "react";
import { unstable_cache } from "next/cache";

/**
 * `unstable_cache` for long lists (every published route, all doctors of a
 * city), kept gzipped. The data cache refuses items over 2 MB without an
 * error, so at a few thousand sites a plain list would silently stop being
 * cached and every hub page or sitemap would read the whole collection again.
 * These lists are repetitive JSON and shrink about ten times.
 *
 * Values must be plain JSON. Within one request the list is unpacked once.
 */
export function packedCache<A extends string[], T>(
  load: (...args: A) => Promise<T>,
  key: string,
  opts: { tags: (...args: A) => string[]; revalidate: number },
): (...args: A) => Promise<T> {
  return cache(async (...args: A): Promise<T> => {
    const packed = await unstable_cache(async () => pack(await load(...args)), [key, ...args], {
      tags: opts.tags(...args),
      revalidate: opts.revalidate,
    })();
    return unpack<T>(packed);
  });
}

export const pack = (value: unknown): string => gzipSync(JSON.stringify(value)).toString("base64");
export const unpack = <T>(packed: string): T => JSON.parse(gunzipSync(Buffer.from(packed, "base64")).toString("utf8")) as T;
