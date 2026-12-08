"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, CheckCircle2, Home, Info, Loader2, Lock, Pencil, Send } from "lucide-react";
import { WhatsAppIcon } from "@/components/marketing/WhatsAppLink";
import { ORDER } from "@/content/marketing";
import { saveIntakeAction, signIntakeUploadAction, type VerifyIntakeResult } from "@/app/(marketing)/get-started/actions";
import { saveIntakeAdminAction } from "@/app/admin/(dash)/intakes/actions";
import { signUploadAction } from "@/app/admin/(dash)/upload-actions";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { uploadImage, type UploadSigner } from "@/lib/client/upload-image";
import { INTAKE_EDITABLE_STATUSES, type IntakeKind, type IntakeStatus } from "@/lib/constants";
import { cn } from "@/lib/cn";
import {
  INTAKE_KIND_LABEL,
  INTAKE_PHOTOS,
  INTAKE_SECTIONS,
  LATE_SECTIONS,
  emptyIntakeData,
  emptyIntakePhotos,
  fieldId,
  intakeContactName,
  mergeIntake,
  mergePhotos,
  missingForSubmit,
  photosWhatsappText,
  requiredProgress,
  splitLines,
  str,
  type IntakeData,
  type IntakeDesignPhoto,
  type IntakePhotos,
  type SectionDef,
} from "@/lib/intake/form";
import type { IntakeView } from "@/lib/intake/server";
import { IntakeCodeForm } from "./IntakeCodeForm";
import { IntakeContextProvider } from "./IntakeContext";
import { IntakeSection, SectionCard, inputClass } from "./IntakeFields";
import { IntakeStart, type StartedWith } from "./IntakeStart";
import { photosHaveDetails } from "@/lib/procedures";
import { AwardPhotos, IntakePhotosSection, SectionPhoto } from "./IntakePhotos";
import { ROWS } from "@/lib/intake/rows";
import { designHiddenFields, designShowsTreatments } from "@/templates/design-photos";
import { DESIGN_STEP_KEYS, DOCTOR_SPECIALTY_KEYS, IntakeDesignStep, IntakeDesignSummary } from "./IntakeDesignStep";

const INTRO: Record<IntakeKind, string> = {
  doctor: "Tell us about yourself and your practice. We use this to write and design your website and visiting card.",
  clinic: "Tell us about your clinic. We use this to write and design your clinic website and visiting card.",
  hospital: "Tell us about your hospital. We use this to write and design your hospital website and visiting card.",
};

const AUTOSAVE_MS = 4000;

const adminSign: UploadSigner = () => signUploadAction({ purpose: "intake" });
const publicSign: UploadSigner = () => signIntakeUploadAction();

const timeOf = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : "");
const dateOf = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");

/**
 * The self-fill website form (/get-started/{kind}), also used by the admin
 * to fill gaps (`mode="admin"`). A new form starts with name, mobile and
 * email, confirmed with a one-time code (IntakeStart); then the form is saved
 * and autosaves. Busy applicants come back later with the same email (code
 * again). "Send for review" needs the required fields.
 */
export function IntakeForm({
  kind,
  initial,
  waNumber,
  mode = "public",
  savedRef,
  prefill,
  places,
  siteTypes,
}: {
  kind: IntakeKind;
  initial: IntakeView | null;
  /** MediReach WhatsApp number (digits). */
  waNumber: string;
  mode?: "public" | "admin";
  /** A blank form, while this browser already has a saved form of this kind (its reference). */
  savedRef?: string;
  /** A new form's answers picked before it opened (the designs chosen on a product page). */
  prefill?: { websiteDesign?: string };
  /** City name → area names (master lists) for the city and area dropdowns. */
  places?: Record<string, string[]>;
  /** Clinic or hospital types from the live category list. */
  siteTypes?: { value: string; label: string }[];
}) {
  const admin = mode === "admin";
  const sections = INTAKE_SECTIONS[kind];
  const photoCfg = INTAKE_PHOTOS[kind];

  const [id, setId] = useState(initial?.id);
  const [email, setEmail] = useState(initial?.email ?? "");
  const [data, setData] = useState<IntakeData>(initial?.data ?? { ...emptyIntakeData(kind), ...prefill });
  const [photos, setPhotos] = useState<IntakePhotos>(initial?.photos ?? emptyIntakePhotos());
  const [status, setStatus] = useState<IntakeStatus>(initial?.status ?? "draft");
  const [ref, setRef] = useState(initial?.ref);
  const [submittedAt, setSubmittedAt] = useState(initial?.submittedAt);
  const [savedAt, setSavedAt] = useState(initial?.lastSavedAt);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [saving, setSaving] = useState<"save" | "submit" | "auto" | null>(null);
  const [dirty, setDirty] = useState(false);
  const [codeFor, setCodeFor] = useState<string | null>(null);
  const [justSent, setJustSent] = useState(false);
  // A new public form opens once its email is confirmed (IntakeStart).
  const [started, setStarted] = useState(admin || initial !== null);
  // Then the website design comes first (step 1): its photos and its fields shape the rest of the form.
  const [choosingDesign, setChoosingDesign] = useState(!admin && !str(initial?.data.websiteDesign) && !str(initial?.data.designDecision));

  const editable = admin || INTAKE_EDITABLE_STATUSES.includes(status);

  // Latest values for async saves, and a change counter so a save never marks newer edits as saved.
  const latest = useRef({ id, email, data, photos });
  latest.current = { id, email, data, photos };
  const version = useRef(0);
  const busy = useRef(false);

  const touch = () => {
    version.current++;
    setDirty(true);
  };
  const changeData = (next: IntakeData) => {
    setData(next);
    touch();
  };
  const changePhotos = (next: IntakePhotos) => {
    setPhotos(next);
    latest.current = { ...latest.current, photos: next };
    touch();
  };

  const apply = (v: IntakeView) => {
    setId(v.id);
    setRef(v.ref);
    setStatus(v.status);
    setSubmittedAt(v.submittedAt);
    setSavedAt(v.lastSavedAt);
    setEmail(v.email);
  };

  const save = useCallback(
    async (how: "save" | "submit" | "auto"): Promise<boolean> => {
      if (busy.current) return false;
      busy.current = true;
      setSaving(how);
      if (how !== "auto") setBanner(null);
      const startVersion = version.current;
      const cur = latest.current;
      try {
        if (admin) {
          const r = await saveIntakeAdminAction({ id: cur.id!, email: cur.email, data: cur.data, photos: cur.photos });
          if (!r.ok) {
            setErrors(r.fieldErrors ?? {});
            setBanner({ tone: "error", text: r.error });
            return false;
          }
          apply(r.data);
        } else {
          const r = await saveIntakeAction({ id: cur.id, kind, email: cur.email, data: cur.data, photos: cur.photos, submit: how === "submit" });
          if (!r.ok) {
            if (r.needsCode && r.email) {
              setCodeFor(r.email);
              return false;
            }
            if (r.existing) {
              helpers.current.openSaved(r.existing);
              setBanner({ tone: "ok", text: `This email already has a ${INTAKE_KIND_LABEL[kind].toLowerCase()} form (${r.existing.ref}). We opened it and added what you just typed. Check it and keep going.` });
              setTimeout(() => void save("auto"), 0);
              return false;
            }
            setErrors(r.fieldErrors ?? {});
            if (how !== "auto" || !r.fieldErrors) setBanner({ tone: "error", text: r.error });
            if (how !== "auto" && r.fieldErrors) {
              const first = Object.keys(r.fieldErrors)[0];
              if (first) requestAnimationFrame(() => focusField(first));
            }
            return false;
          }
          if (!cur.id) helpers.current.rememberInUrl();
          apply(r.intake);
          // Uploads waiting for this save need the id before React re-renders.
          latest.current = { ...latest.current, id: r.intake.id };
          if (how === "submit") {
            setJustSent(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }
        setErrors({});
        if (version.current === startVersion) setDirty(false);
        if (how === "save") setBanner({ tone: "ok", text: admin ? "Changes saved." : "Saved. You can close this page and finish later with the same email." });
        return true;
      } catch {
        setBanner({ tone: "error", text: "Could not save. Check your internet connection and try again." });
        return false;
      } finally {
        busy.current = false;
        setSaving(null);
      }
    },
    [admin, kind],
  );

  // Autosave once the form exists.
  useEffect(() => {
    if (!dirty || !id || !editable) return;
    const t = setTimeout(() => void save("auto"), AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [dirty, id, editable, data, photos, email, save]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  /** The design step's own photos (in place of the design's stock photos). */
  const changeDesignPhotos = (design: IntakeDesignPhoto[]) => changePhotos({ ...latest.current.photos, design });
  const uploadDesignPhoto = async (file: File) => {
    if (!(await ensureSaved())) throw new Error("Save your form first: photos are saved with it.");
    const up = await uploadImage(file, "intake", admin ? adminSign : publicSign, { maxSide: 2000 });
    return { publicId: up.publicId, url: up.url };
  };
  /** Open a section or field; design answers live on step 1. */
  const goToField = (key: string) => {
    if ((DESIGN_STEP_KEYS as readonly string[]).includes(key) && !admin) {
      setChoosingDesign(true);
      window.scrollTo({ top: 0 });
      setTimeout(() => focusField(key), 350);
      return;
    }
    focusField(key);
  };

  /** Photos need a saved form (the upload is tied to it). */
  const ensureSaved = useCallback(async () => {
    // A save already running (the first one right after the email is confirmed) gives the form its id: wait for it.
    for (let i = 0; i < 100 && busy.current && !latest.current.id; i++) await new Promise((r) => setTimeout(r, 150));
    if (latest.current.id) return true;
    if (!latest.current.email.trim()) {
      setErrors((e) => ({ ...e, email: "Enter your email first: photos are saved with your form." }));
      focusField("email");
      return false;
    }
    return save("save");
  }, [save]);

  /**
   * After the first save the URL becomes ?continue=1, so a refresh reopens
   * this form; a plain /get-started/{kind} always starts blank. (Same route:
   * replaceState keeps this page instance.)
   */
  function rememberInUrl() {
    if (admin) return;
    savedUrl.current = `${window.location.pathname}?continue=1`;
    window.history.replaceState(window.history.state, "", savedUrl.current);
  }
  const savedUrl = useRef<string | null>(null);
  // Confirming the email sets the login cookie, so Next.js re-renders the page and puts its own URL back a moment later: keep ?continue=1.
  useEffect(() => {
    const want = savedUrl.current;
    if (want && `${window.location.pathname}${window.location.search}` !== want) window.history.replaceState(window.history.state, "", want);
  });

  /** Open a saved form, keeping what was just typed on top (fill-in-the-blanks). */
  function openSaved(saved: IntakeView) {
    const merged = mergeIntake(kind, latest.current.data, saved.data);
    const mergedPhotos = mergePhotos(latest.current.photos, saved.photos, photoCfg.galleryMax);
    apply(saved);
    setData(merged);
    setPhotos(mergedPhotos);
    latest.current = { id: saved.id, email: saved.email, data: merged, photos: mergedPhotos };
    rememberInUrl();
    touch();
  }

  // save() is memoised; it reaches these through a ref so it always gets the current ones.
  const helpers = useRef({ openSaved, rememberInUrl });
  helpers.current = { openSaved, rememberInUrl };

  /** Email confirmed on the first step: fill name and mobile, open a saved form of this kind if there is one, and save. */
  function begin(start: StartedWith, verified?: Extract<VerifyIntakeResult, { ok: true }>) {
    const typed = { ...latest.current.data, [kind === "doctor" ? "fullName" : "name"]: start.name, mobile: start.mobile };
    setEmail(start.email);
    setData(typed);
    latest.current = { ...latest.current, email: start.email, data: typed };
    if (verified?.intake) openSaved(verified.intake);
    touch();
    setStarted(true);
    window.scrollTo({ top: 0 });
    setBanner({
      tone: "ok",
      text: verified?.intake
        ? `This email already has a ${INTAKE_KIND_LABEL[kind].toLowerCase()} form (${verified.intake.ref}). We opened it. Check it and keep going.`
        : "Email confirmed. Your form saves as you fill it, so you can stop any time and log in again with this email to finish.",
    });
    void save("auto");
  }

  function onVerified(r: Extract<VerifyIntakeResult, { ok: true }>) {
    setCodeFor(null);
    if (r.intake) openSaved(r.intake);
    touch();
    setBanner({ tone: "ok", text: r.intake ? "Email confirmed. We opened your saved form and added what you just typed. Check it and keep going." : "Email confirmed. Your form is saved." });
    // Quiet save: keeps the message above.
    void save("auto");
  }

  const missing = missingForSubmit(kind, data);
  // Fields the chosen design doesn't show are left out of the form (their answers are kept).
  const design = str(data.websiteDesign);
  // Fields the design step asks (a doctor's specialty) aren't asked again below; the team's view keeps them in place.
  const hidden = new Set([...designHiddenFields(kind, design), ...(kind === "doctor" && !admin ? DOCTOR_SPECIALTY_KEYS : [])]);
  const forDesign = (sec: SectionDef): SectionDef => (hidden.size ? { ...sec, fields: sec.fields.filter((f) => !hidden.has(f.key)) } : sec);
  const progress = requiredProgress(kind, data);
  const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;
  const name = intakeContactName(kind, data);

  // After sending: a centred thank-you instead of the form, with Edit and Home.
  if (justSent && !admin) {
    const waHref = `https://wa.me/${waNumber.replace(/\D/g, "")}?text=${encodeURIComponent(photosWhatsappText(ref, email, name))}`;
    return (
      <div className="flex min-h-[calc(100dvh-10rem)] items-center justify-center pb-16">
        <div role="status" className="w-full max-w-lg rounded-3xl bg-surface p-6 text-center shadow-lift ring-1 ring-ink/5 sm:p-10">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-leaf/15">
            <CheckCircle2 className="size-9 text-leaf" strokeWidth={1.75} aria-hidden />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold tracking-[-0.015em] text-ink">Thank you{name ? `, ${name}` : ""}</h1>
          <p className="mt-2 font-semibold text-ink">{ORDER.submitted.title}.</p>
          <p className="mt-1 text-body/85">{ORDER.submitted.review}</p>
          <p className="mx-auto mt-4 inline-block rounded-xl bg-paper px-4 py-2 text-sm text-body">
            Form reference <strong className="whitespace-nowrap font-display text-base text-ink">{ref}</strong>
          </p>
          <ol className="mx-auto mt-6 max-w-sm space-y-3 text-left text-sm text-body">
            {ORDER.submitted.next.map((t, i) => (
              <li key={t} className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-lagoon/10 text-xs font-bold text-lagoon">{i + 1}</span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
          {photos.viaWhatsapp && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-[#1f8f4e] px-4 text-sm font-semibold text-white hover:bg-[#187a42]"
            >
              <WhatsAppIcon className="size-5" /> Send your photos on WhatsApp
            </a>
          )}
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => {
                setJustSent(false);
                window.scrollTo({ top: 0 });
              }}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] border border-ink/20 bg-surface px-5 font-semibold text-ink hover:bg-paper"
            >
              <Pencil className="size-4" aria-hidden /> Edit my form
            </button>
            <Link href="/" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-marigold px-5 font-semibold text-white hover:bg-marigold-700">
              <Home className="size-4" aria-hidden /> Back to home
            </Link>
          </div>
          <p className="mt-5 text-xs text-body/70">
            We emailed a confirmation to <span className="break-all">{email}</span>. To change anything later, use Get started → Continue with your email.
          </p>
        </div>
      </div>
    );
  }

  const back = (
    <Link href="/get-started" className="inline-flex items-center gap-1.5 text-sm font-medium text-lagoon hover:text-ink">
      <ArrowLeft className="size-4" aria-hidden /> All options
    </Link>
  );

  if (!started) {
    return (
      <div className="space-y-6 pb-24">
        <header className="space-y-4">
          {back}
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-[-0.015em] text-ink sm:text-4xl">{INTAKE_KIND_LABEL[kind]} form</h1>
            <p className="mt-2 max-w-2xl text-body/85">{INTRO[kind]}</p>
          </div>
        </header>
        <IntakeStart kind={kind} savedRef={savedRef} onStarted={begin} />
      </div>
    );
  }

  const codeDialog = (
    <Dialog open={codeFor !== null} onOpenChange={(o) => !o && setCodeFor(null)}>
      <DialogContent className="rounded-2xl border-line bg-surface p-6 sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-2xl font-semibold text-ink">Confirm your email again</DialogTitle>
        </DialogHeader>
        {codeFor && <IntakeCodeForm email={codeFor} kind={kind} confirm onVerified={onVerified} />}
        <p className="text-xs text-body/70">You were logged out while filling the form. To keep your details private, we check it&apos;s you before saving. What you typed here is kept.</p>
      </DialogContent>
    </Dialog>
  );

  // Step 1: the website design, before the rest of the form.
  if (choosingDesign && editable) {
    return (
      <div className="pb-24">
        <header className="mb-6 space-y-4">
          {back}
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-[-0.015em] text-ink sm:text-4xl">{INTAKE_KIND_LABEL[kind]} form</h1>
            <p className="mt-2 max-w-2xl text-body/85">{INTRO[kind]}</p>
          </div>
        </header>
        {banner && (
          <p role={banner.tone === "error" ? "alert" : "status"} className={cn("mb-4 rounded-xl p-3 text-sm", banner.tone === "error" ? "bg-clay/10 text-clay-text" : "bg-leaf/10 text-leaf-text")}>
            {banner.text}
          </p>
        )}
        <IntakeContextProvider value={{ ensureSaved, sign: admin ? adminSign : publicSign, errors, kind, data, places, siteTypes }}>
          <div className="animate-in fade-in-0 duration-500">
            <IntakeDesignStep
              kind={kind}
              data={data}
              onChange={changeData}
              photos={photos.design ?? []}
              onPhotosChange={changeDesignPhotos}
              upload={uploadDesignPhoto}
              errors={errors}
              onContinue={() => {
                setChoosingDesign(false);
                window.scrollTo({ top: 0 });
                if (dirty) void save("auto");
              }}
            />
          </div>
        </IntakeContextProvider>
        <p className="mt-3 text-right text-xs text-body/70" aria-live="polite">
          {saving ? "Saving…" : dirty ? (id ? "Unsaved changes" : "Not saved yet") : savedAt && id ? `Saved ${timeOf(savedAt)}` : ""}
        </p>
        {codeDialog}
      </div>
    );
  }

  return (
    <div className={cn(!admin && "pb-32 animate-in fade-in-0 duration-500")}>
      {!admin && (
        <header className="mb-6 space-y-4">
          {back}
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-[-0.015em] text-ink sm:text-4xl">{INTAKE_KIND_LABEL[kind]} form</h1>
            <p className="mt-2 max-w-2xl text-body/85">{INTRO[kind]}</p>
          </div>
          <div className="flex gap-3 rounded-2xl border border-lagoon/25 bg-lagoon/5 p-4 text-sm text-body">
            <Info className="mt-0.5 size-5 shrink-0 text-lagoon" aria-hidden />
            <p>
              <strong className="text-ink">Busy? You don&apos;t have to finish now.</strong> Fill what you can and press <strong>Save</strong>. Next time, open{" "}
              <strong>Get started → Continue with your email</strong> and log in with the <strong>same email</strong> to add or change anything. Photos can be uploaded here or sent on WhatsApp.
            </p>
          </div>
        </header>
      )}

      {!admin && status !== "draft" && (
        <div role="status" className="mb-6 flex gap-3 rounded-2xl border border-line bg-surface p-4 text-sm text-body">
          {editable ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-leaf" aria-hidden /> : <Lock className="mt-0.5 size-5 shrink-0 text-lagoon" aria-hidden />}
          <p>
            {editable
              ? `Sent for review on ${dateOf(submittedAt)}. You can still change anything; our team sees the update.`
              : "Our team has started your website from this form, so it can't be changed here. Message us on WhatsApp for any changes."}
          </p>
        </div>
      )}

      <IntakeContextProvider value={{ ensureSaved, sign: admin ? adminSign : publicSign, errors, kind, data, places, siteTypes }}>
        <form onSubmit={(e) => e.preventDefault()} noValidate>
          <fieldset disabled={!editable} className="min-w-0 space-y-5">
            <SectionCard id="section-email" title={admin ? "Applicant email" : "Your email"}>
              <div className="space-y-1.5">
                <label htmlFor={fieldId("email")} className="block text-sm font-medium text-body">
                  Email <span className="text-clay-text">*</span>
                </label>
                <div className="relative sm:max-w-md">
                  <input
                    id={fieldId("email")}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    readOnly={!admin}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      touch();
                    }}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={`${fieldId("email")}-help`}
                    className={cn(inputClass, "h-11", !admin && "bg-paper pr-28 text-body/85")}
                  />
                  {!admin && (
                    <span className="pointer-events-none absolute right-3 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 text-xs font-semibold text-leaf-text">
                      <BadgeCheck className="size-4" aria-hidden /> Confirmed
                    </span>
                  )}
                </div>
                <p id={`${fieldId("email")}-help`} className={cn("text-sm", errors.email ? "text-clay-text" : "text-body/70")}>
                  {errors.email ?? (admin ? "The applicant logs in with this email." : "Use this email next time to log in and complete or change the form.")}
                </p>
                {!admin && id && (
                  <p className="text-xs text-body/70">
                    Form ref <strong className="whitespace-nowrap">{ref}</strong>. Filling for someone else?{" "}
                    <a href={`/get-started/${kind}`} className="underline underline-offset-2">
                      Start a new form
                    </a>
                  </p>
                )}
              </div>
            </SectionCard>

            {!admin && <IntakeDesignSummary kind={kind} data={data} photos={photos.design ?? []} onChangeDesign={() => goToField("websiteDesign")} />}

            {sections
              .filter((s) => !(LATE_SECTIONS as readonly string[]).includes(s.key))
              .map((s) => (
                <IntakeSection
                  key={s.key}
                  section={forDesign(s)}
                  data={data}
                  onChange={changeData}
                  errors={errors}
                  extra={
                    kind === "doctor" && s.key === "beyond" ? (
                      <SectionPhoto
                        photoKey="beyond"
                        label="Photo for your story"
                        help="Optional. You running the marathon, on a trek, playing music or at a social-work camp. A wide (landscape) photo works best. No patient photos."
                        photos={photos}
                        onChange={changePhotos}
                        ensureSaved={ensureSaved}
                        sign={admin ? adminSign : publicSign}
                        disabled={!editable}
                      />
                    ) : kind === "doctor" && s.key === "practice" ? (
                      <AwardPhotos
                        titles={[...new Set(splitLines(data.awards).map((l) => ROWS.awards.parse(l).title ?? "").filter(Boolean))]}
                        photos={photos}
                        onChange={changePhotos}
                        ensureSaved={ensureSaved}
                        sign={admin ? adminSign : publicSign}
                        disabled={!editable}
                      />
                    ) : undefined
                  }
                />
              ))}

            <IntakePhotosSection
              config={photoCfg}
              photos={photos}
              onChange={changePhotos}
              ensureSaved={ensureSaved}
              sign={admin ? adminSign : publicSign}
              waNumber={waNumber}
              formRef={ref}
              email={email}
              name={name}
              disabled={!editable}
              error={errors.photos}
              // Treatments and procedures: shown by the chosen design (specialty clinic designs, hospitals), else by the clinic type.
              details={kind !== "doctor" && (designShowsTreatments(kind, design) ?? photosHaveDetails(kind, kind === "clinic" ? String(data.clinicType ?? "") : undefined))}
            />

            {sections
              // The design section is step 1 (the team's view keeps it here).
              .filter((s) => (LATE_SECTIONS as readonly string[]).includes(s.key) && (admin || s.key !== "design"))
              .map((s) => (
                <IntakeSection key={s.key} section={forDesign(s)} data={data} onChange={changeData} errors={errors} />
              ))}

            {!admin && editable && (
              <SectionCard id="section-send" title="Check and send">
                {missing.length ? (
                  <>
                    <p className="text-sm text-body">
                      {missing.length === 1 ? "1 required item is" : `${missing.length} required items are`} still empty. You can save now and add them later, or fill them and send:
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {missing.map((m) => (
                        // Several awards can point at the same field, so the label is part of the key.
                        <li key={`${m.key}:${m.label}`}>
                          <button type="button" onClick={() => goToField(m.key)} className="rounded-full border border-marigold/40 bg-marigold/10 px-3 py-1 text-sm text-ink hover:bg-marigold/20">
                            {m.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="text-sm text-body">Everything required is filled. Send it to our team for review. You can still make changes after sending.</p>
                )}
              </SectionCard>
            )}
          </fieldset>
        </form>
      </IntakeContextProvider>

      {banner && (
        <p role={banner.tone === "error" ? "alert" : "status"} className={cn("mt-4 rounded-xl p-3 text-sm", banner.tone === "error" ? "bg-clay/10 text-clay-text" : "bg-leaf/10 text-leaf-text")}>
          {banner.text}
        </p>
      )}

      {/* Action bar */}
      {editable && (
        <div className={cn(admin ? "sticky bottom-0 z-20 -mx-4 mt-6 border-t border-line bg-card/95 px-4 py-3 backdrop-blur" : "fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 shadow-[0_-2px_8px_rgba(10,63,63,.06)] backdrop-blur")}>
          <div className={cn("mx-auto flex items-center gap-3", !admin && "max-w-3xl px-4 py-3")}>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2 text-xs text-body/80">
                <span>
                  Required: <strong className="text-ink">{progress.done}</strong>/{progress.total}
                </span>
                <span aria-live="polite" className="truncate">
                  {saving ? "Saving…" : dirty ? (id ? "Unsaved changes" : "Not saved yet") : savedAt && id ? `Saved ${timeOf(savedAt)}` : ""}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
                <div className="h-full rounded-full bg-lagoon transition-[width]" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <button
              type="button"
              onClick={() => void save("save")}
              disabled={saving !== null}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[10px] border border-ink/20 bg-surface px-4 font-semibold text-ink hover:bg-paper disabled:opacity-60"
            >
              {saving === "save" && <Loader2 className="size-4 animate-spin" aria-hidden />} {admin ? "Save changes" : "Save"}
            </button>
            {!admin && (
              <button
                type="button"
                onClick={() => void save("submit")}
                disabled={saving !== null}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[10px] bg-marigold px-4 font-semibold text-white hover:bg-marigold-700 disabled:opacity-60"
              >
                {saving === "submit" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
                <span className="hidden sm:inline">{status === "draft" ? "Send for review" : "Send update"}</span>
                <span className="sm:hidden">Send</span>
              </button>
            )}
          </div>
        </div>
      )}

      {codeDialog}
    </div>
  );
}

function focusField(key: string) {
  const el = document.getElementById(fieldId(key)) ?? document.getElementById(`section-${key}`);
  if (!el) return;
  // A field inside a folded part (step 1's "Specialty not listed?") opens it first.
  const folded = el.closest("details");
  if (folded && !folded.open) folded.open = true;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) el.focus({ preventScroll: true });
}
