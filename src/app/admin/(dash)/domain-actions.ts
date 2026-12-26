"use server";

import { z } from "zod";
import { ActionError, adminAction, auditCtx, objectId } from "@/lib/admin/action";
import { audit } from "@/lib/api/audit";
import { checkOwnDomain } from "@/lib/domains/server";
import type { DomainCheck } from "@/lib/domains/shared";
import { revalidateSiteRoute } from "@/lib/public/revalidate";
import type { SiteRoute } from "@/lib/site";
import { DoctorProfile } from "@/models/DoctorProfile";
import { Establishment } from "@/models/Establishment";
import type { OwnDomainDoc } from "@/models/shared";

export interface OwnDomainCheckResult {
  name: string;
  status: OwnDomainDoc["status"];
  connectedAt?: string;
  check: DomainCheck;
}

/**
 * Connect / re-check a site's own domain (super admin): adds it to the Vercel
 * project, works out the DNS records, and fetches the domain to see it serve
 * this website. The first successful check makes it the website address
 * (a "requested" domain becomes "active"); the subdomain then redirects to it.
 */
export const checkOwnDomainAction = adminAction(
  { schema: z.object({ target: z.enum(["doctor", "site"]), id: objectId }), roles: ["superadmin"] },
  async ({ target, id }, admin): Promise<OwnDomainCheckResult> => {
    const doc =
      target === "doctor"
        ? await DoctorProfile.findById(id).select({ status: 1, citySlug: 1, slug: 1, ownDomain: 1 }).lean()
        : await Establishment.findById(id).select({ status: 1, kind: 1, citySlug: 1, slug: 1, ownDomain: 1 }).lean();
    if (!doc) throw new ActionError("Website not found.");
    const od = doc.ownDomain;
    if (!od?.name) throw new ActionError("Enter the domain and let it save first.");
    if (od.status === "expired") throw new ActionError("This domain is marked Expired. Set it to Requested or Active, then check again.");

    const kind: SiteRoute["kind"] = target === "doctor" ? "doctor" : "kind" in doc && doc.kind === "hospital" ? "hospital" : "clinic";
    const route = doc.status === "published" && doc.citySlug && doc.slug ? { kind, citySlug: doc.citySlug, slug: doc.slug } : null;
    const check = await checkOwnDomain(od.name, route);

    const connected = check.state === "connected";
    const connectedAt = od.connectedAt ?? (connected ? new Date() : undefined);
    const status = connected && od.status === "requested" ? "active" : od.status;
    const set = {
      "ownDomain.check": { ...check, at: new Date(check.at) },
      ...(connectedAt && !od.connectedAt ? { "ownDomain.connectedAt": connectedAt } : {}),
      ...(status !== od.status ? { "ownDomain.status": status } : {}),
    };
    // Only if the domain wasn't changed meanwhile.
    const Model = (target === "doctor" ? DoctorProfile : Establishment) as unknown as typeof DoctorProfile;
    await Model.updateOne({ _id: id, "ownDomain.name": od.name }, { $set: set });

    await audit(auditCtx(admin), target === "doctor" ? "doctor.domain_check" : "establishment.domain_check", {
      entity: target === "doctor" ? "DoctorProfile" : "Establishment",
      entityId: id,
      diff: { domain: od.name, state: check.state, ...(status !== od.status ? { status } : {}) },
    });
    // The website address (canonical, cards, links) may have just moved to the domain.
    if (route) await revalidateSiteRoute(route);

    return { name: od.name, status, ...(connectedAt ? { connectedAt: new Date(connectedAt).toISOString() } : {}), check };
  },
);
