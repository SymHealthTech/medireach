import "server-only";
import { optionalEnv } from "@/lib/env";

/**
 * The few Vercel REST calls the own-domain add-on needs: add a domain to this
 * project, read whether Vercel has verified it, read its DNS config, remove it.
 *
 * Needs VERCEL_API_TOKEN and VERCEL_PROJECT_ID (and VERCEL_TEAM_ID when the
 * project belongs to a team). Without them the dashboard still works: the
 * domain is added by hand in Vercel → Project → Settings → Domains, and the
 * connection check only tests whether the domain serves the site.
 */

const API = "https://api.vercel.com";

interface VercelConfig {
  token: string;
  project: string;
  teamId: string;
}

function config(): VercelConfig | null {
  const token = optionalEnv("VERCEL_API_TOKEN");
  const project = optionalEnv("VERCEL_PROJECT_ID");
  return token && project ? { token, project, teamId: optionalEnv("VERCEL_TEAM_ID") } : null;
}

export const vercelConfigured = () => config() !== null;

export class VercelError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "VercelError";
  }
}

async function call<T>(c: VercelConfig, method: string, path: string, body?: unknown): Promise<T> {
  const url = new URL(`${API}${path}`);
  if (c.teamId) url.searchParams.set("teamId", c.teamId);
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${c.token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: { code?: string; message?: string } } & T;
  if (!res.ok) throw new VercelError(data.error?.message ?? `Vercel answered ${res.status}`, res.status, data.error?.code);
  return data;
}

export interface VercelVerification {
  type: string;
  domain: string;
  value: string;
  reason?: string;
}

export interface VercelProjectDomain {
  name: string;
  verified: boolean;
  verification?: VercelVerification[];
  redirect?: string | null;
}

export interface VercelDomainConfig {
  misconfigured: boolean;
  recommendedIPv4?: { rank: number; value: string[] }[];
  recommendedCNAME?: { rank: number; value: string }[];
}

const enc = encodeURIComponent;

/** The domain as this project has it, or null when it isn't added. */
export async function getProjectDomain(name: string): Promise<VercelProjectDomain | null> {
  const c = config();
  if (!c) return null;
  try {
    return await call<VercelProjectDomain>(c, "GET", `/v9/projects/${enc(c.project)}/domains/${enc(name)}`);
  } catch (err) {
    if (err instanceof VercelError && err.status === 404) return null;
    throw err;
  }
}

/**
 * Add the domain to the project (no-op when it's already there). `redirectTo`
 * makes it a permanent redirect to another of the project's domains (www ↔ bare).
 */
export async function addProjectDomain(name: string, redirectTo?: string): Promise<VercelProjectDomain> {
  const c = config();
  if (!c) throw new VercelError("Vercel is not configured.", 0);
  const existing = await getProjectDomain(name);
  if (existing) return existing;
  return call<VercelProjectDomain>(c, "POST", `/v10/projects/${enc(c.project)}/domains`, {
    name,
    ...(redirectTo ? { redirect: redirectTo, redirectStatusCode: 308 } : {}),
  });
}

/** Ask Vercel to re-check the TXT ownership record of a domain used elsewhere on Vercel. */
export async function verifyProjectDomain(name: string): Promise<VercelProjectDomain> {
  const c = config();
  if (!c) throw new VercelError("Vercel is not configured.", 0);
  return call<VercelProjectDomain>(c, "POST", `/v9/projects/${enc(c.project)}/domains/${enc(name)}/verify`);
}

/** How the domain's DNS looks to Vercel, with the records it recommends for this project. */
export async function getDomainConfig(name: string): Promise<VercelDomainConfig | null> {
  const c = config();
  if (!c) return null;
  return call<VercelDomainConfig>(c, "GET", `/v6/domains/${enc(name)}/config`);
}

/** Remove the domain from the project (no-op when it isn't there). */
export async function removeProjectDomain(name: string): Promise<void> {
  const c = config();
  if (!c) return;
  try {
    await call(c, "DELETE", `/v9/projects/${enc(c.project)}/domains/${enc(name)}`);
  } catch (err) {
    if (err instanceof VercelError && err.status === 404) return;
    throw err;
  }
}
