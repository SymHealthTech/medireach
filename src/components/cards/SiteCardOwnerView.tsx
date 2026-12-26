import { Download, FileText, ImageIcon } from "lucide-react";
import { CardFrame } from "@/components/cards/CardFrame";
import { CardShare } from "@/components/cards/CardShare";
import { resolveSiteCardTemplate, siteCardProps } from "@/lib/cards/render";
import { CARD_SIZE, type PublicEstablishment } from "@/templates/types";

/**
 * A clinic's or hospital's visiting card tools, as the owner sees them after
 * logging in (and on the demo clinic): the live card, a link to share, the
 * WhatsApp image, full-card and print-ready PDFs, and previews of what they
 * download. The site counterpart of DoctorCardView.
 */
export function SiteCardOwnerView({
  site: s,
  cardUrl,
  filesBase,
  version,
}: {
  site: PublicEstablishment;
  /** Link to share for the card page. */
  cardUrl: string;
  /** Base path of the card files (…/phone.png, …/phone.pdf, …/print.pdf, …/print.png). */
  filesBase: string;
  /** Cache-busting version for the file links. */
  version?: string;
}) {
  const Card = resolveSiteCardTemplate(s.siteTemplateId);
  const v = version ? `?v=${encodeURIComponent(version)}` : "";
  const file = (name: string) => `${filesBase}/${name}${v}`;
  const downloads = [
    { href: file("phone.png"), icon: ImageIcon, title: "Card image", meta: "PNG · 1080 × 1920", note: "For WhatsApp status and sharing" },
    { href: file("phone.pdf"), icon: FileText, title: "Full card PDF", meta: "PDF · whole card", note: "The whole card as a PDF; its Call, WhatsApp, Directions and Website buttons work" },
    { href: file("print.pdf"), icon: FileText, title: "Print-ready PDF", meta: "PDF · 85 × 55 mm", note: "Send to any printer; its buttons also work on screen" },
    { href: file("print.png"), icon: Download, title: "Print card image", meta: "PNG · 300 dpi", note: "For designers and printers" },
  ];
  const phone = CARD_SIZE.phone;
  const print = CARD_SIZE.print;
  const who = s.kind === "hospital" ? "hospital" : "clinic";

  return (
    <main className="mx-auto grid w-full max-w-content gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[420px_minmax(0,1fr)] lg:gap-14 lg:py-14">
      <div className="lg:sticky lg:top-8 lg:self-start">
        <CardFrame width={phone.width} height={phone.height} label={`${s.name} – visiting card`} className="rounded-3xl shadow-lift" interactive fallbackScale={0.36}>
          <Card {...siteCardProps(s, "phone", "html", { links: true })} />
        </CardFrame>
      </div>

      <div className="min-w-0 space-y-8">
        <div>
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-lagoon">
            <span aria-hidden className="h-px w-8 bg-marigold" />
            Visiting card
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">Share it, save it, print it</h2>
          <p className="mt-3 max-w-xl text-body/80">
            One card for every way patients reach your {who}: a link to send, an image for WhatsApp, and a print-ready file for paper cards.
          </p>
        </div>

        <section aria-labelledby="share-title" className="rounded-[28px] bg-surface p-6 shadow-soft ring-1 ring-ink/5 sm:p-8">
          <h3 id="share-title" className="font-display text-xl font-semibold text-ink">
            Share the card
          </h3>
          <div className="mt-4">
            <CardShare url={cardUrl} title={s.name} />
          </div>
        </section>

        <section aria-labelledby="download-title" className="rounded-[28px] bg-surface p-6 shadow-soft ring-1 ring-ink/5 sm:p-8">
          <h3 id="download-title" className="font-display text-xl font-semibold text-ink">
            Download
          </h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {downloads.map(({ href, icon: Icon, title, meta, note }) => (
              <li key={title}>
                <a href={href} download rel="nofollow" className="group flex h-full items-start gap-4 rounded-2xl border border-line bg-paper p-4 transition hover:border-lagoon/40 hover:bg-mint">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ink text-paper">
                    <Icon className="size-5" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink">{title}</span>
                    <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-lagoon">{meta}</span>
                    <span className="mt-0.5 block text-sm text-body/75">{note}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="preview-title" className="space-y-4">
          <h3 id="preview-title" className="font-display text-xl font-semibold text-ink">
            What you download
          </h3>
          <div className="grid items-start gap-6 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
            <figure className="space-y-2">
              <CardFrame width={phone.width} height={phone.height} label="Card image, for phones" className="rounded-2xl shadow-lift ring-1 ring-ink/5" fallbackScale={0.2}>
                <Card {...siteCardProps(s, "phone", "html")} />
              </CardFrame>
              <figcaption className="text-sm text-muted-foreground">Card image, for phones</figcaption>
            </figure>
            <figure className="space-y-2">
              <CardFrame width={print.width} height={print.height} label="Printable card" className="rounded-xl shadow-lift ring-1 ring-ink/5" fallbackScale={0.4}>
                <Card {...siteCardProps(s, "print", "html")} />
              </CardFrame>
              <figcaption className="text-sm text-muted-foreground">Printable card, 85 × 55 mm</figcaption>
            </figure>
          </div>
        </section>
      </div>
    </main>
  );
}
