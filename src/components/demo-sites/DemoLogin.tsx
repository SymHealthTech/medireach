import "server-only";
import { DemoLoginForm } from "@/components/account/DemoLoginForm";
import { DoctorLoginShell } from "@/components/account/DoctorLoginShell";
import { DEMO_PUBLIC_CLINICS, demoBase, demoLogin, demoNoun } from "@/fixtures/demo-clinics";
import { loadDemo, type DemoKind, type DemoParams } from "./shared";

// ----------------------------------------------------------------- Login

export async function DemoLoginPage({ kind, params }: { kind: DemoKind; params: DemoParams }) {
  const c = await loadDemo(kind, params);
  const s = DEMO_PUBLIC_CLINICS[c.key]!;
  return (
    <DoctorLoginShell
      audience={kind === "hospital" ? "hospital" : "site"}
      photo={s.coverPhoto?.url}
      doctor={{ name: s.name, specialty: s.category?.name ?? demoNoun(c), ...(s.logo ? { photo: s.logo.url } : {}), siteUrl: demoBase(c) }}
      footer={<p className="mt-6 text-xs text-muted-foreground">This is a demo. Real {kind}s log in with a one-time code sent to their email, no password needed.</p>}
    >
      <DemoLoginForm email={demoLogin(c).email} password={demoLogin(c).password} next={`${demoBase(c)}/admin`} greeting="Welcome back" />
    </DoctorLoginShell>
  );
}
