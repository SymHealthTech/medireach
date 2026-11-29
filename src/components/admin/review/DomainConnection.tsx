"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Globe, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/admin/StatusBadge";
import { checkOwnDomainAction } from "@/app/admin/(dash)/domain-actions";
import { defaultDnsRecords, type DnsRecord, type OwnDomainFormValue } from "@/lib/domains/shared";
import { domainUrl, liveDomain } from "@/lib/site";

/**
 * The own domain's connection, under the Own domain fields: the DNS records
 * to add at the domain provider, the last check, and "Connect and check".
 */
export function DomainConnection({
  target,
  siteId,
  value,
  published,
  disabled,
  onSaveAll,
  onServer,
}: {
  target: "doctor" | "site";
  siteId?: string;
  value: OwnDomainFormValue;
  published: boolean;
  disabled: boolean;
  /** Saves every unsaved change first (the check reads the saved domain); true when all saved. */
  onSaveAll: () => Promise<boolean>;
  /** The check changed the saved value (status, connected, last check): show it without an unsaved change. */
  onServer: (v: OwnDomainFormValue) => void;
}) {
  const [busy, setBusy] = useState(false);
  const name = value.name.trim();
  if (!name) return null;

  const live = liveDomain(value);
  const check = value.check;
  const records = check?.records.length ? check.records : defaultDnsRecords(name);
  // A live domain whose last check failed: the website still uses it, so show what to fix.
  const failing = Boolean(live && check && check.state !== "connected");

  async function run() {
    setBusy(true);
    try {
      if (!(await onSaveAll())) return;
      const res = await checkOwnDomainAction({ target, id: siteId! });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      const { name: checked, status, connectedAt, check: c } = res.data;
      onServer({ ...value, name: checked, status, ...(connectedAt ? { connectedAt } : {}), check: c });
      if (c.state === "connected") toast.success(`${checked} is connected`);
      else toast.message(c.state === "pending" ? "Not connected yet" : "Domain problem", { description: c.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-line bg-mist/40 p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Globe className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 break-all font-medium text-ink">{name}</span>
        {value.status === "expired" ? (
          <Pill>Expired: redirects to the subdomain</Pill>
        ) : live ? (
          <Pill tone="leaf">Live: this is the website address</Pill>
        ) : value.connectedAt && value.status !== "active" ? (
          <Pill tone="marigold">Connected; set the status to Active to use it</Pill>
        ) : check?.state === "error" ? (
          <Pill tone="clay">Problem</Pill>
        ) : (
          <Pill tone="marigold">Not connected yet</Pill>
        )}
        {live && (
          <a href={domainUrl(name)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-lagoon hover:underline">
            Open <ExternalLink className="size-3.5" />
          </a>
        )}
      </div>

      {check && (
        <p className={check.state === "error" ? "text-sm text-clay-text" : "text-sm text-body"}>
          {check.message}{" "}
          <span className="text-muted-foreground">Checked {new Date(check.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}.</span>
        </p>
      )}
      {failing && (
        <p className="text-sm text-clay-text">The website still uses {name}. If the domain was moved away, set the status to Expired so the subdomain takes over again.</p>
      )}

      {value.status !== "expired" && (!live || failing) && (
        <div className="space-y-2">
          <p className="text-sm text-body">At the domain provider (GoDaddy, Hostinger, BigRock…), open the DNS settings of {name.replace(/^www\./, "")} and add:</p>
          <DnsTable records={records} />
          <p className="text-xs text-muted-foreground">
            Remove any other A or CNAME record with the same name first. DNS changes take a few minutes to a few hours. HTTPS is set up automatically.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant={live ? "outline" : "default"} disabled={disabled || busy || !siteId || value.status === "expired"} onClick={() => void run()}>
          {busy ? <Loader2 className="animate-spin" /> : live || check ? <RefreshCw /> : <Globe />}
          {live || check ? "Check again" : "Connect and check"}
        </Button>
        {!published && <span className="text-xs text-muted-foreground">The check passes once the website is published.</span>}
      </div>
    </div>
  );
}

function DnsTable({ records }: { records: DnsRecord[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-line bg-card">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/50 text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">Type</th>
            <th className="px-3 py-2 font-medium">Name / Host</th>
            <th className="px-3 py-2 font-medium">Value / Points to</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={`${r.type}:${r.name}:${r.value}`} className="border-t border-line">
              <td className="px-3 py-2 font-mono text-xs">{r.type}</td>
              <td className="px-3 py-2 font-mono text-xs">{r.name}</td>
              <td className="px-3 py-2">
                <CopyValue value={r.value} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CopyValue({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="flex items-center gap-1.5">
      <code className="break-all font-mono text-xs">{value}</code>
      <button
        type="button"
        aria-label={`Copy ${value}`}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-ink"
        onClick={() => {
          void navigator.clipboard?.writeText(value).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          });
        }}
      >
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      </button>
    </span>
  );
}
