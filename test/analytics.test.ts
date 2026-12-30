import { describe, expect, it } from "vitest";
import { isTrackedPage } from "@/lib/analytics";

const HOST = "medireach.co.in";
const tracked = (path: string, host = HOST) => isTrackedPage(host, path, HOST);

describe("Google Analytics pages", () => {
  it("counts MediReach's public pages", () => {
    for (const p of ["/", "/pricing", "/appointment-app", "/get-started", "/get-started/doctor", "/pune/doctor/amit"]) expect(tracked(p), p).toBe(true);
  });
  it("never counts dashboards, logins or private links", () => {
    for (const p of ["/admin", "/admin/seo", "/account/site/1", "/desk", "/app", "/login", "/doctor-login", "/preview/token", "/get-started/continue"]) expect(tracked(p), p).toBe(false);
  });
  it("never counts doctors' websites, previews or local testing", () => {
    for (const h of ["amit.medireach.co.in", "drshah.in", "medireach.vercel.app", "localhost"]) expect(tracked("/", h), h).toBe(false);
  });
});
