import { NextResponse } from "next/server";
import { audit } from "@/lib/api/audit";
import { PracticeAccessError, practiceActor } from "@/lib/appointments/access";
import { DAY_RE } from "@/lib/appointments/constants";
import { buildPracticeExport } from "@/lib/appointments/export";

/**
 * Download a practice's patient data as Excel (owner only: receptionists
 * never get exports). `?practice=d:<id>&from=YYYY-MM-DD&to=YYYY-MM-DD&label=…`;
 * no range = everything kept. Every download is audit-logged.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request) {
  const url = new URL(req.url);
  const practice = url.searchParams.get("practice") ?? "";
  const from = url.searchParams.get("from") ?? undefined;
  const to = url.searchParams.get("to") ?? undefined;
  const label = (url.searchParams.get("label") ?? "All records").slice(0, 40);
  if ((from && !DAY_RE.test(from)) || (to && !DAY_RE.test(to))) return NextResponse.json({ error: "Bad date." }, { status: 400 });
  try {
    const a = await practiceActor(practice, { ownerOnly: true });
    const file = await buildPracticeExport(a.practice, { ...(from ? { from } : {}), ...(to ? { to } : {}), label });
    await audit({ userId: a.practice.id, role: a.practice.kind === "doctor" ? "doctor" : "owner", name: a.practice.name }, "patients.export", {
      diff: { from: from ?? null, to: to ?? null, visits: file.visits },
    });
    return new NextResponse(new Uint8Array(file.buffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${file.filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    if (e instanceof PracticeAccessError) return NextResponse.json({ error: e.message }, { status: 403 });
    throw e;
  }
}
