"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, adminAction, auditCtx } from "@/lib/admin/action";
import { audit } from "@/lib/api/audit";
import { checkWebsites } from "@/lib/google/index-status";
import { SearchConsoleError, submitSitemap } from "@/lib/google/search-console";
import { revalidateMasters } from "@/lib/public/revalidate";

/** Refresh every public page (profiles, hubs, sitemaps) on next visit. */
export const revalidateAllAction = adminAction({ schema: z.object({}), roles: ["superadmin"] }, async (_input, admin) => {
  revalidateMasters(); // also revalidates the doctors tag
  revalidatePath("/", "layout");
  await audit(auditCtx(admin), "seo.revalidate_all");
  return { at: new Date().toISOString() };
});

/** Search Console's problems are for the admin to fix, so they are shown as they are. */
async function withGoogle<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (err) {
    if (err instanceof SearchConsoleError) throw new ActionError(err.message);
    throw err;
  }
}

/** Ask Google whether every website, or this one, is on Google. */
export const checkIndexingAction = adminAction({ schema: z.object({ url: z.string().url().max(300).optional() }), roles: ["superadmin"] }, async ({ url }) => withGoogle(() => checkWebsites(url)));

/** Ask Google to read the sitemap again (publishing does it by itself). */
export const submitSitemapAction = adminAction({ schema: z.object({}), roles: ["superadmin"] }, async (_input, admin) => {
  await withGoogle(submitSitemap);
  await audit(auditCtx(admin), "seo.submit_sitemap");
  return { at: new Date().toISOString() };
});
