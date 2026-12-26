import { demoCardFile } from "@/components/demo-sites/DemoCards";

/** Demo hospital card downloads (phone/print PNG and PDF), rendered from the fixture; static, like the sample doctor cards. */
export const dynamic = "force-static";

export function GET(_req: Request, { params }: { params: Promise<{ key: string; file: string }> }) {
  return demoCardFile("hospital", params);
}
