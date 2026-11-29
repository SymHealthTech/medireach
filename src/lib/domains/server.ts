import "server-only";
import { ActionError } from "@/lib/admin/action";
import { toDateInput } from "@/lib/format";
import { domainUrl, type SiteRoute } from "@/lib/site";
import { ownDomainTaken, type UrlKeyOwner } from "@/lib/url-keys";
import type { OwnDomainDoc } from "@/models/shared";
import {
  apexOf,
  defaultDnsRecords,
  DOMAIN_PING_PATH,
  wwwPartner,
  type DnsRecord,
  type DomainCheck,
  type OwnDomainFormValue,
} from "@/lib/domains/shared";
import {
  addProjectDomain,
  getDomainConfig,
  removeProjectDomain,
  vercelConfigured,
  VercelError,
  verifyProjectDomain,
  type VercelProjectDomain,
} from "@/lib/domains/vercel";

export function ownDomainToForm(od: OwnDomainDoc | null | undefined): OwnDomainFormValue {
  return {
    name: od?.name ?? "",
    status: od?.status ?? "requested",
    cost: od?.cost ?? undefined,
    renewalDate: od?.renewalDate ? toDateInput(od.renewalDate) : "",
    ...(od?.connectedAt ? { connectedAt: new Date(od.connectedAt).toISOString() } : {}),
    ...(od?.check
      ? {
          check: {
            state: od.check.state,
            message: od.check.message,
            at: new Date(od.check.at).toISOString(),
            records: od.check.records.map((r) => ({ type: r.type, name: r.name, value: r.value })),
          },
        }
      : {}),
  };
}

/**
 * Save the Business step's own-domain fields. A new or cleared name drops the
 * old domain's connection (and takes it off Vercel); the same name keeps it.
 */
export async function applyOwnDomain(
  doc: { ownDomain?: OwnDomainDoc | null },
  input: { name: string; status: OwnDomainDoc["status"]; cost?: number; renewalDate?: Date },
  owner: UrlKeyOwner,
): Promise<void> {
  const before = doc.ownDomain?.name ? doc.ownDomain : undefined;
  if (!input.name) {
    if (before) await releaseOwnDomain(before.name);
    doc.ownDomain = undefined;
    return;
  }
  if (input.name !== before?.name && (await ownDomainTaken(input.name, owner))) {
    throw new ActionError("That domain belongs to another website on MediReach.", { "ownDomain.name": "Already used by another website." });
  }
  const same = before?.name === input.name;
  if (before && !same) await releaseOwnDomain(before.name);
  doc.ownDomain = {
    name: input.name,
    status: input.status,
    cost: input.cost,
    renewalDate: input.renewalDate,
    ...(same && before.connectedAt ? { connectedAt: before.connectedAt } : {}),
    ...(same && before.check ? { check: before.check } : {}),
  };
}

/** Take a domain (and its www/bare twin) off the Vercel project. Best effort: never blocks a save. */
export async function releaseOwnDomain(name: string): Promise<void> {
  const partner = wwwPartner(name);
  for (const n of partner ? [partner, name] : [name]) {
    try {
      await removeProjectDomain(n);
    } catch (err) {
      console.error(`[domains] could not remove ${n} from Vercel`, err);
    }
  }
}

type Ping = { ok: true; route: SiteRoute | null } | { ok: false; error: string };

/** Fetch the domain's site marker. Proves DNS, Vercel and HTTPS all work. */
async function pingDomain(name: string): Promise<Ping> {
  try {
    const res = await fetch(`${domainUrl(name)}${DOMAIN_PING_PATH}`, {
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(8_000),
      headers: { accept: "application/json" },
    });
    if (!res.ok) return { ok: false, error: `answered ${res.status}` };
    const body = (await res.json().catch(() => null)) as Partial<SiteRoute> | null;
    return { ok: true, route: body?.kind && body.citySlug && body.slug ? { kind: body.kind, citySlug: body.citySlug, slug: body.slug } : null };
  } catch (err) {
    const cause = err instanceof Error ? ((err.cause as { code?: string } | undefined)?.code ?? err.name) : "error";
    return { ok: false, error: cause };
  }
}

/** "_vercel.drshah.in" → "_vercel" (names as typed at the provider, relative to the domain). */
function relativeName(fqdn: string, domain: string): string {
  const apex = apexOf(domain);
  return fqdn === apex ? "@" : fqdn.endsWith(`.${apex}`) ? fqdn.slice(0, -(apex.length + 1)) : fqdn;
}

const sameRoute = (a: SiteRoute | null, b: SiteRoute) => Boolean(a && a.kind === b.kind && a.citySlug === b.citySlug && a.slug === b.slug);

/**
 * Connect / re-check a site's own domain: add it (and www) to the Vercel
 * project, collect the DNS records the provider needs, then fetch the domain
 * to see that it really serves this site over HTTPS.
 */
export async function checkOwnDomain(name: string, route: SiteRoute | null): Promise<DomainCheck> {
  const at = new Date().toISOString();
  const partner = wwwPartner(name);
  let targets: { a?: string; cname?: string } = {};
  const ownership: DnsRecord[] = [];
  let vercelNote: string | undefined;

  if (vercelConfigured()) {
    try {
      let pd: VercelProjectDomain = await addProjectDomain(name);
      if (partner) await addProjectDomain(partner, name).catch((err) => console.error(`[domains] could not add ${partner}`, err));
      if (!pd.verified) pd = await verifyProjectDomain(name).catch(() => pd);
      if (!pd.verified) {
        for (const v of pd.verification ?? []) ownership.push({ type: "TXT", name: relativeName(v.domain, name), value: v.value });
        vercelNote = "Vercel needs the TXT record below to confirm the domain is yours (it is linked to another Vercel account).";
      }
      const cfg = await getDomainConfig(name).catch(() => null);
      const a = [...(cfg?.recommendedIPv4 ?? [])].sort((x, y) => x.rank - y.rank)[0]?.value[0];
      const cname = [...(cfg?.recommendedCNAME ?? [])].sort((x, y) => x.rank - y.rank)[0]?.value.replace(/\.$/, "");
      targets = { ...(a ? { a } : {}), ...(cname ? { cname } : {}) };
    } catch (err) {
      console.error("[domains] Vercel", err);
      const code = err instanceof VercelError ? err.code : undefined;
      const message =
        code === "domain_already_in_use" || code === "domain_taken"
          ? "This domain is already used by another Vercel project. Remove it there first."
          : `Vercel refused the domain: ${err instanceof Error ? err.message : "unknown error"}`;
      return { state: "error", message, at, records: defaultDnsRecords(name) };
    }
  }

  const records = [...defaultDnsRecords(name, targets), ...ownership];
  if (!route) return { state: "error", message: "Publish the website first; the domain shows the live site.", at, records };

  const ping = await pingDomain(name);
  if (ping.ok && sameRoute(ping.route, route)) {
    return { state: "connected", message: `Working: ${name} shows this website over HTTPS.`, at, records };
  }
  if (ping.ok) {
    return { state: "error", message: `${name} answers, but not with this website. Check that no other site uses it.`, at, records };
  }
  const message =
    vercelNote ??
    (vercelConfigured()
      ? "Not reachable yet. Add the DNS records below at the domain provider (GoDaddy, Hostinger…). DNS changes take a few minutes to a few hours; then check again."
      : "Not reachable yet. Add the domain in Vercel (Project → Settings → Domains), add the DNS records below at the domain provider, then check again.");
  return { state: "pending", message: `${message} (Last try: ${ping.error}.)`, at, records };
}
