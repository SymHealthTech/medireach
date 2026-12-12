"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, KeyRound, Loader2, Plus, Trash2, UserRoundPlus, X } from "lucide-react";
import { toast } from "sonner";
import { type DeskUserRow } from "@/app/practice-actions";
import { usePracticeApi } from "@/components/practice/practice-api";
import { Switch } from "@/components/ui/switch";
import { dash } from "@/components/dashboard/prefs";
import { LIMITS, type VisitType } from "@/lib/appointments/constants";
import { cn } from "@/lib/cn";

// ---------------------------------------------------------------------------
// Appointment types
// ---------------------------------------------------------------------------

export function VisitTypesEditor({ practice, initial }: { practice: string; initial: VisitType[] }) {
  const api = usePracticeApi();
  const [list, setList] = useState(initial.map((t) => ({ name: t.name, fee: t.fee !== undefined ? String(t.fee) : "" })));
  const [saved, setSaved] = useState(JSON.stringify(list));
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(list) !== saved;

  function add() {
    const name = newName.trim();
    if (name.length < 2) return;
    if (list.some((t) => t.name.toLowerCase() === name.toLowerCase())) return setError("That type is already in the list.");
    if (list.length >= LIMITS.visitTypes) return setError(`Up to ${LIMITS.visitTypes} types.`);
    setList([...list, { name: name.slice(0, LIMITS.visitTypeName), fee: "" }]);
    setNewName("");
    setError("");
  }

  function save() {
    setError("");
    start(async () => {
      const res = await api.saveVisitTypesAction(
        practice,
        list.map((t) => ({ name: t.name, fee: t.fee })),
      );
      if (!res.ok) return setError(res.error);
      setSaved(JSON.stringify(list));
      toast.success("Appointment types saved.");
    });
  }

  return (
    <div className="space-y-3">
      <ul className="divide-y divide-line rounded-xl border border-line">
        {list.map((t, i) => (
          <li key={i} className="flex items-center gap-2 px-3 py-2">
            <input
              value={t.name}
              onChange={(e) => setList(list.map((x, j) => (j === i ? { ...x, name: e.target.value.slice(0, LIMITS.visitTypeName) } : x)))}
              aria-label="Type name"
              className={cn(dash.input, "h-10 flex-1")}
            />
            <span className="relative w-28">
              <span className="pointer-events-none absolute left-3 top-2.5 text-sm text-muted-foreground">₹</span>
              <input
                value={t.fee}
                onChange={(e) => setList(list.map((x, j) => (j === i ? { ...x, fee: e.target.value.replace(/\D/g, "").slice(0, 7) } : x)))}
                inputMode="numeric"
                placeholder="Usual fee"
                aria-label={`Usual fee for ${t.name}`}
                className={cn(dash.input, "h-10 pl-7")}
              />
            </span>
            <button
              type="button"
              onClick={() => setList(list.filter((_, j) => j !== i))}
              disabled={list.length <= 1}
              aria-label={`Delete ${t.name}`}
              className="inline-flex size-10 items-center justify-center rounded-[10px] text-muted-foreground hover:bg-clay/10 hover:text-clay-text disabled:opacity-40"
            >
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder="New type, e.g. Dressing"
          maxLength={LIMITS.visitTypeName}
          aria-label="New appointment type"
          className={cn(dash.input, "flex-1")}
        />
        <button type="button" onClick={add} disabled={newName.trim().length < 2} className={dash.ghost}>
          <Plus className="size-4" /> Add
        </button>
      </div>
      {error && <p className="text-sm text-clay-text">{error}</p>}
      <div className="flex items-center gap-3">
        <button type="button" onClick={save} disabled={!dirty || pending} className={dash.primary}>
          {pending && <Loader2 className="size-4 animate-spin" />} Save types
        </button>
        {dirty && <span className="text-sm text-muted-foreground">Unsaved changes</span>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Receptionist logins
// ---------------------------------------------------------------------------

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

function PasswordInput({ value, onChange, label, autoComplete = "new-password" }: { value: string; onChange: (v: string) => void; label: string; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  return (
    <label className="block space-y-1.5">
      <span className={dash.label}>{label}</span>
      <span className="relative block">
        <input type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} maxLength={LIMITS.passwordMax} className={cn(dash.input, "pr-11")} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1 top-1 inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:text-ink">
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </span>
    </label>
  );
}

const suggestLogin = (name: string, practiceName: string) => {
  const a = name.trim().toLowerCase().split(/\s+/)[0]?.replace(/[^a-z0-9]/g, "") ?? "";
  const b = practiceName
    .toLowerCase()
    .replace(/^dr\.?\s+/, "")
    .replace(/[^a-z0-9 ]/g, "")
    .split(/\s+/)
    .filter((w) => !["clinic", "hospital", "the", "and", "dr"].includes(w))[0];
  return [a, b].filter(Boolean).join(".").slice(0, 32);
};

export function DeskUsersManager({ practice, practiceName, initial }: { practice: string; practiceName: string; initial: DeskUserRow[] }) {
  const api = usePracticeApi();
  const [users, setUsers] = useState(initial);
  const [adding, setAdding] = useState(initial.length === 0);
  const [name, setName] = useState("");
  const [loginName, setLoginName] = useState("");
  const [touchedLogin, setTouchedLogin] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pwFor, setPwFor] = useState<string | null>(null);
  const [newPw, setNewPw] = useState("");
  const [pending, start] = useTransition();

  function create(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const res = await api.createDeskUserAction(practice, { name, loginName, password });
      if (!res.ok) return setError(res.error);
      setUsers([...users, res.data]);
      toast.success(`Login made for ${res.data.name}. Give them the login name "${res.data.loginName}" and the password.`);
      setName("");
      setLoginName("");
      setTouchedLogin(false);
      setPassword("");
      setAdding(false);
    });
  }

  function changePw(id: string) {
    setError("");
    start(async () => {
      const res = await api.changeDeskPasswordAction(practice, id, newPw);
      if (!res.ok) return setError(res.error);
      toast.success("Password changed. They are logged out everywhere and must use the new password.");
      setPwFor(null);
      setNewPw("");
    });
  }

  function remove(u: DeskUserRow) {
    if (!window.confirm(`Delete the login of ${u.name} (${u.loginName})? They are logged out at once.`)) return;
    start(async () => {
      const res = await api.deleteDeskUserAction(practice, u.id);
      if (!res.ok) return void toast.error(res.error);
      setUsers(users.filter((x) => x.id !== u.id));
      toast.success("Login deleted.");
    });
  }

  return (
    <div className="space-y-4">
      {users.length > 0 && (
        <ul className={cn(dash.card, "divide-y divide-line")}>
          {users.map((u) => (
            <li key={u.id} className="space-y-3 px-4 py-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-lagoon/10 font-semibold text-lagoon">{u.name[0]?.toUpperCase()}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{u.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Login name <code className="rounded bg-muted px-1.5 py-0.5 text-ink">{u.loginName}</code>
                    {" · "}
                    {u.lastLoginAt ? `last login ${dateFmt.format(new Date(u.lastLoginAt))}` : "not logged in yet"}
                  </p>
                </div>
                <button type="button" onClick={() => (setPwFor(pwFor === u.id ? null : u.id), setNewPw(""), setError(""))} className={dash.ghost}>
                  <KeyRound className="size-4" /> Change password
                </button>
                <button type="button" onClick={() => remove(u)} disabled={pending} className={cn(dash.ghost, "hover:border-clay/40 hover:text-clay-text")}>
                  <Trash2 className="size-4" /> Delete
                </button>
              </div>
              {pwFor === u.id && (
                <div className="flex flex-wrap items-end gap-2 rounded-xl bg-paper p-3">
                  <div className="min-w-[220px] flex-1">
                    <PasswordInput value={newPw} onChange={setNewPw} label={`New password for ${u.name}`} />
                  </div>
                  <button type="button" onClick={() => changePw(u.id)} disabled={pending || newPw.length < LIMITS.passwordMin} className={dash.primary}>
                    {pending && <Loader2 className="size-4 animate-spin" />} Save password
                  </button>
                  <button type="button" onClick={() => setPwFor(null)} aria-label="Cancel" className={cn(dash.ghost, "px-3")}>
                    <X className="size-4" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {adding ? (
        <form onSubmit={create} className={cn(dash.cardPad, "space-y-4")}>
          <h2 className={dash.h2}>New receptionist login</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className={dash.label}>Name</span>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!touchedLogin) setLoginName(suggestLogin(e.target.value, practiceName));
                }}
                maxLength={80}
                placeholder="e.g. Priya Patil"
                className={dash.input}
              />
            </label>
            <label className="block space-y-1.5">
              <span className={dash.label}>Login name</span>
              <input
                value={loginName}
                onChange={(e) => {
                  setTouchedLogin(true);
                  setLoginName(e.target.value.toLowerCase().replace(/\s/g, ""));
                }}
                maxLength={32}
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                placeholder="e.g. priya.shahclinic"
                className={dash.input}
              />
              <span className="block text-xs text-muted-foreground">Unique across MediReach: letters, numbers, dot, dash.</span>
            </label>
            <div className="sm:col-span-2">
              <PasswordInput value={password} onChange={setPassword} label="Password" />
              <p className="mt-1 text-xs text-muted-foreground">At least {LIMITS.passwordMin} characters with a number, different from your own password and other receptionists&apos;.</p>
            </div>
          </div>
          {error && <p className="text-sm text-clay-text">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={pending || name.trim().length < 2 || loginName.length < 4 || password.length < LIMITS.passwordMin} className={dash.primary}>
              {pending && <Loader2 className="size-4 animate-spin" />} Create login
            </button>
            {users.length > 0 && (
              <button type="button" onClick={() => setAdding(false)} className={dash.ghost}>
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : (
        <>
          {error && <p className="text-sm text-clay-text">{error}</p>}
          {users.length < LIMITS.deskUsers && (
            <button type="button" onClick={() => (setAdding(true), setError(""))} className={dash.primary}>
              <UserRoundPlus className="size-4" /> Add receptionist
            </button>
          )}
        </>
      )}
    </div>
  );
}

export function DeskFeesToggle({ practice, initial }: { practice: string; initial: boolean }) {
  const api = usePracticeApi();
  const [on, setOn] = useState(initial);
  const [pending, start] = useTransition();
  return (
    <label className="flex items-center gap-3">
      <Switch
        checked={on}
        disabled={pending}
        onCheckedChange={(v) =>
          start(async () => {
            const res = await api.setDeskFeesAction(practice, v);
            if (!res.ok) return void toast.error(res.error);
            setOn(v);
            toast.success(v ? "Receptionists can now enter fees and payments." : "Only you enter fees now.");
          })
        }
      />
      <span className="text-sm font-semibold text-ink">Receptionists can enter fees and payments</span>
    </label>
  );
}
