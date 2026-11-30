import { demoCardFile } from "@/components/demo-sites/DemoSitePages";

/** Demo hospital card downloads (phone/print PNG and PDF), rendered from the fixture. */
export function GET(req: Request, { params }: { params: Promise<{ key: string; file: string }> }) {
  return demoCardFile("hospital", req, params);
}
