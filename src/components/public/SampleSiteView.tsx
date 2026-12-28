import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ProfileView } from "@/components/public/ProfileView";
import { DesignSwitcher } from "@/components/public/DesignSwitcher";
import { SAMPLE_DESIGNS } from "@/lib/sample-designs";
import { SAMPLE_PUBLIC_DOCTORS } from "@/fixtures/sample-public";

/** A built-in example doctor's website, in its own design or in `design`. Used by /sample/[key] and its ?design= twin. */
export function SampleSiteView({ sampleKey: key, design }: { sampleKey: string; design?: string }) {
  const doctor = SAMPLE_PUBLIC_DOCTORS[key as keyof typeof SAMPLE_PUBLIC_DOCTORS];
  if (!doctor) notFound();
  // ?design= wins; otherwise the doctor's own design (demo doctors have one), else Classic.
  const current =
    SAMPLE_DESIGNS.find((d) => d.key === design && d.ready) ??
    SAMPLE_DESIGNS.find((d) => d.key === doctor.portfolioTemplateId && d.ready) ??
    SAMPLE_DESIGNS[0]!;
  const demo = doctor.id.startsWith("demo-");
  // Each design has its own demo doctor: a demo doctor asked for in another
  // design opens that design's own doctor instead (old ?design= links).
  if (demo && current.key !== doctor.portfolioTemplateId && current.sample !== key) redirect(`/sample/${current.sample}?design=${current.key}`);

  return (
    <>
      <div data-demo-chrome className="bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">
        {demo ? `Demo website — ${doctor.fullName} and the clinic are fictional.` : "Sample page — this doctor and clinic are made up."}{" "}
        <Link href="/" className="underline">
          {demo ? "Get a website like this" : "Get your own page"}
        </Link>
      </div>
      <ProfileView doctor={{ ...doctor, portfolioTemplateId: current.key }} jsonLd={false} />
      <DesignSwitcher current={current.key} />
    </>
  );
}
