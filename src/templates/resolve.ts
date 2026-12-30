import { DEFAULT_TEMPLATE_KEY, type TemplateKey } from "@/lib/constants";

/** Keys whose slot status is "ready", per type (see lib/public/templates.ts). */
export interface ReadyTemplates {
  portfolio: readonly string[];
  clinic?: readonly string[];
  hospital?: readonly string[];
}

/** The slot key that renders: `key` when it exists and is ready, else Classic. */
export function resolveKey<K extends TemplateKey>(map: Record<K, unknown>, key: string, ready: readonly string[] | undefined): K {
  const k = key as K;
  return Object.hasOwn(map, k) && map[k] && (k === DEFAULT_TEMPLATE_KEY || !ready || ready.includes(k)) ? k : (DEFAULT_TEMPLATE_KEY as K);
}

export function resolve<K extends TemplateKey, T>(map: Record<K, T>, key: string, ready: readonly string[] | undefined): T {
  return map[resolveKey(map, key, ready)];
}
