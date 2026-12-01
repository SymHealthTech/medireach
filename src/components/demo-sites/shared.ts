import "server-only";
import { notFound } from "next/navigation";
import { DEMO_CLINICS, demoKind, type DemoClinic } from "@/fixtures/demo-clinics";

/**
 * The demo clinic and hospital sites and their demo dashboards, shared by
 * /sample/clinic/{key}/… and /sample/hospital/{key}/… (each route file is a
 * thin wrapper passing its kind). Fixtures only, nothing is saved; noindex.
 *
 * Split by page (website, login, dashboard, website editor, cards) so each
 * route only ships the client code it renders: the public demo website must
 * not carry the dashboard's editor.
 */

export type DemoKind = "clinic" | "hospital";
export type DemoParams = Promise<{ key: string }>;

export const demoParams = (kind: DemoKind) => DEMO_CLINICS.filter((c) => demoKind(c) === kind).map((c) => ({ key: c.key }));

export async function loadDemo(kind: DemoKind, params: DemoParams): Promise<DemoClinic> {
  const { key } = await params;
  const c = DEMO_CLINICS.find((x) => x.key === key && demoKind(x) === kind);
  if (!c) notFound();
  return c;
}
