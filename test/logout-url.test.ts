import { describe, expect, it } from "vitest";
import { logoutUrl, type CurrentAccount } from "@/lib/auth/doctor";
import { domainUrl, subdomainUrl } from "@/lib/site";

/** Plain objects stand in for the Mongoose documents: logoutUrl only reads fields. */
const doctor = { _id: "d1", status: "published", citySlug: "pune", slug: "dr-amit", subdomain: "amit" };
const clinic = { _id: "s1", kind: "clinic", status: "published", citySlug: "pune", slug: "shree-skin", subdomain: "shreeskin" };
const account = (a: { doctor?: object | null; sites?: object[] }) => ({ email: "x@y.in", name: "X", doctor: a.doctor ?? null, sites: a.sites ?? [] }) as unknown as CurrentAccount;

describe("logoutUrl: logging out lands on the site's own website, never the MediReach /login", () => {
  it("a doctor goes back to their website", () => {
    expect(logoutUrl(account({ doctor }))).toBe(subdomainUrl("amit"));
  });

  it("a site dashboard goes back to that site's website", () => {
    const me = account({ doctor, sites: [clinic] });
    expect(logoutUrl(me, me.sites[0])).toBe(subdomainUrl("shreeskin"));
  });

  it("a live own domain wins over the subdomain", () => {
    const ownDomain = { name: "drshah.in", status: "active", connectedAt: new Date() };
    expect(logoutUrl(account({ doctor: { ...doctor, ownDomain } }))).toBe(domainUrl("drshah.in"));
  });

  it("not published yet: the site's own login page", () => {
    expect(logoutUrl(account({ doctor: { ...doctor, status: "draft" } }))).toBe("/doctor-login?d=d1");
    expect(logoutUrl(account({ sites: [{ ...clinic, status: "draft" }] }))).toBe("/doctor-login?s=s1");
  });

  it("an owner of several sites on the account hub: the plain dashboard login", () => {
    expect(logoutUrl(account({ sites: [clinic, { ...clinic, _id: "s2" }] }))).toBe("/doctor-login");
  });
});
