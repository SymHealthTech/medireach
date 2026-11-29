import { PRODUCTION_HOSTNAME, ROOT_HOSTNAME } from "@/lib/site";

/**
 * Own domains (the custom-domain add-on: drshah.in instead of
 * drshah.medireach.co.in). Edge-safe: the middleware, the editor and the
 * server all use these.
 *
 * A site's own domain is served by this same app. Its DNS points at Vercel,
 * the domain is added to the Vercel project, and the middleware maps the host
 * to the site, exactly like a subdomain. Nothing is built per doctor.
 */

/** Answers "which site is this?" on an own domain; the connection check fetches it. */
export const DOMAIN_PING_PATH = "/.well-known/medireach-site";

/** Request header the middleware sets on a known own domain's robots.txt. */
export const OWN_DOMAIN_HEADER = "x-medireach-own-domain";

/** Vercel's default DNS targets (the project's own recommended values, when the API gives them, win). */
export const VERCEL_A_RECORD = "76.76.21.21";
export const VERCEL_CNAME = "cname.vercel-dns.com";

export interface DnsRecord {
  type: "A" | "CNAME" | "TXT";
  /** As typed in the domain provider's DNS page: "@" for the domain itself, "www", "_vercel"… */
  name: string;
  value: string;
}

/** Second-level suffixes sold as if they were top-level (drshah.co.in is a whole domain, not a subdomain). */
const SECOND_LEVEL = new Set([
  "co.in", "net.in", "org.in", "gen.in", "firm.in", "ind.in", "ac.in", "edu.in", "res.in", "gov.in", "nic.in",
  "co.uk", "org.uk", "me.uk", "ltd.uk", "plc.uk",
  "com.au", "net.au", "org.au",
  "co.nz", "org.nz",
  "com.sg", "com.my", "co.za", "com.br", "com.np", "com.bd", "com.lk", "com.pk", "co.ae",
]);

const LABEL = "[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?";
const DOMAIN_RE = new RegExp(`^(?:${LABEL}\\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$`);
const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;

/** "https://www.DrShah.in/about" → "www.drshah.in". */
export function normalizeDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, "")
    .replace(/[/?#].*$/, "")
    .replace(/:\d+$/, "")
    .replace(/\.+$/, "");
}

/** The registrable domain: "clinic.drshah.co.in" → "drshah.co.in". */
export function apexOf(domain: string): string {
  const labels = domain.split(".");
  const n = labels.length >= 3 && SECOND_LEVEL.has(labels.slice(-2).join(".")) ? 3 : 2;
  return labels.slice(-n).join(".");
}

/** "drshah.in" / "drshah.co.in": the whole domain, not a subdomain of it. */
export const isApexDomain = (domain: string) => apexOf(domain) === domain;

/**
 * The other spelling visitors may type, which redirects to the chosen one:
 * drshah.in ↔ www.drshah.in. Null for other subdomains (clinic.drshah.in).
 */
export function wwwPartner(domain: string): string | null {
  if (domain.startsWith("www.") && isApexDomain(domain.slice(4))) return domain.slice(4);
  return isApexDomain(domain) ? `www.${domain}` : null;
}

/** Why this can't be a site's own domain (null = fine). Expects a normalized name. */
export function ownDomainError(domain: string): string | null {
  if (!domain) return "Enter a domain like drshah.in";
  if (domain.length > 253 || !DOMAIN_RE.test(domain) || IPV4_RE.test(domain)) return "Enter a domain like drshah.in";
  for (const ours of new Set([ROOT_HOSTNAME, PRODUCTION_HOSTNAME])) {
    if (domain === ours || domain.endsWith(`.${ours}`)) return "That is a MediReach address; enter the doctor's own domain.";
  }
  if (/(^|\.)(vercel\.app|vercel\.sh|localhost)$/.test(domain)) return "Enter the doctor's own domain.";
  return null;
}

export type HostKind = "apex" | "www" | "subdomain" | "platform" | "custom";

/**
 * What a request's host is: the MediReach apex, www, a site subdomain
 * (amit.medireach.co.in), a platform address that behaves like the apex
 * (localhost, an IP, *.vercel.app previews, deeper subdomains), or someone's
 * own domain.
 */
export function hostKind(host: string): HostKind {
  if (host === ROOT_HOSTNAME) return "apex";
  if (host === `www.${ROOT_HOSTNAME}`) return "www";
  if (host.endsWith(`.${ROOT_HOSTNAME}`)) return host.slice(0, -(ROOT_HOSTNAME.length + 1)).includes(".") ? "platform" : "subdomain";
  if (!host.includes(".") || IPV4_RE.test(host) || host.startsWith("[") || /(^|\.)(vercel\.app|vercel\.sh|localhost)$/.test(host)) return "platform";
  return DOMAIN_RE.test(host) ? "custom" : "platform";
}

/** The DNS records to add at the domain provider (Vercel's defaults; the check swaps in the project's own values). */
export function defaultDnsRecords(domain: string, targets: { a?: string; cname?: string } = {}): DnsRecord[] {
  const a = targets.a ?? VERCEL_A_RECORD;
  const cname = targets.cname ?? VERCEL_CNAME;
  const apex = apexOf(domain);
  if (domain === apex || domain === `www.${apex}`) {
    return [
      { type: "A", name: "@", value: a },
      { type: "CNAME", name: "www", value: cname },
    ];
  }
  return [{ type: "CNAME", name: domain.slice(0, -(apex.length + 1)), value: cname }];
}

export type DomainCheckState = "connected" | "pending" | "error";

/** The last connection check, as stored on the site and shown in the editor. */
export interface DomainCheck {
  state: DomainCheckState;
  message: string;
  /** ISO time. */
  at: string;
  records: DnsRecord[];
}

/** The editor's own-domain value (lib/doctors/form.ts and lib/establishments/form.ts share it). */
export interface OwnDomainFormValue {
  name: string;
  status: "requested" | "active" | "expired";
  cost: number | undefined;
  renewalDate: string;
  /** Read-only: when the check first saw the domain serve this site (ISO). */
  connectedAt?: string;
  /** Read-only: the last connection check. */
  check?: DomainCheck;
}
