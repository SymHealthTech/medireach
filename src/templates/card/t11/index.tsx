import { formatPhone } from "@/lib/phone";
import { ROOT_HOSTNAME } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { clip, Icon, QrBlock, shortUrl, type ICONS } from "@/templates/card/parts";
import { DevBanner } from "@/templates/DevBanner";
import { ActionDock, BELOW_DOCK, dockOnHeader, doctorCardActions, printDock, type DockStyle } from "@/templates/card/actions";
import { CARD_SIZE, type CardTemplateProps } from "@/templates/types";

/**
 * Visiting card for doctor design "Mint" (slot t11, dentists): bottle green
 * ink, fresh mint and white, a bold name over a mint marker stroke and the
 * portrait in a tall arch, as on the website.
 *
 *  - print (85 × 55 mm): the name, buttons and contact rows on white; a mint
 *    panel on the right with the arch portrait and the QR code.
 *  - phone (1080 × 1920): a soft mint header with the arch portrait and the
 *    name, centred; the one-tap buttons on its edge, then contact rows, an
 *    ice-mint QR panel and the footer.
 *
 * Satori-safe: inline styles, flexbox only, <img> and inline <svg>.
 */

const INK = "#0C3326";
const MINT = "#6EE7B7";
const MINT_SOFT = "#DCF6EA";
const LEAF = "#127A57";
const ICE = "#F2F9F5";
const TEXT = "#12241C";
const MUTED = "#53665C";
const LINE = "#D9E7DF";

const FOOTER = 96;
/** Phone header height: the same for every doctor, so the buttons on its edge are always in the same place. */
const HEADER = 900;
/** Where the buttons sit on the phone card: on the mint header's bottom edge (also used for the PDF links). */
export const PHONE_DOCK = dockOnHeader(HEADER, 80);
/** Where the buttons sit on the print card: the band between the name and the contact rows, left of the mint panel. */
export const PRINT_DOCK = printDock(52, 612, 226);
const DOCK_STYLE = (fonts: CardTemplateProps["fonts"]): DockStyle => ({
  tileBg: "#FFFFFF",
  tileText: INK,
  iconColor: LEAF,
  border: `2px solid ${LINE}`,
  radius: 22,
  shadow: "0 16px 32px -22px rgba(12,51,38,0.5)",
  font: fonts.body,
});

const TOOTH =
  "M7.2 2.6c-2.6 0-4.4 2-4.4 4.9 0 2.3.9 3.8 1.5 5.6.7 2.1.9 4.6 1.8 6.8.4 1.1 1.1 1.5 1.8 1.5.9 0 1.3-.9 1.5-2.1l.6-3.3c.2-.9.6-1.3 1.1-1.3h1.8c.5 0 .9.4 1.1 1.3l.6 3.3c.2 1.2.6 2.1 1.5 2.1.7 0 1.4-.4 1.8-1.5.9-2.2 1.1-4.7 1.8-6.8.6-1.8 1.5-3.3 1.5-5.6 0-2.9-1.8-4.9-4.4-4.9-2 0-3.1 1.2-4.8 1.2S9.2 2.6 7.2 2.6z";

function Tooth({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d={TOOTH} fill={color} />
    </svg>
  );
}

function initials(name: string): string {
  const parts = name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.at(-1)?.[0] ?? "")).toUpperCase();
}

const nameSize = (name: string, base: number) => (name.length > 26 ? Math.round(base * 0.74) : name.length > 20 ? Math.round(base * 0.86) : base);

/** The portrait in a tall arch (round top, softly rounded foot) with a white border. */
function Arch({ url, name, width, height, border, fonts }: { url?: string; name: string; width: number; height: number; border: number; fonts: CardTemplateProps["fonts"] }) {
  const foot = Math.round(width * 0.16);
  const r = `${width}px ${width}px ${foot}px ${foot}px`;
  return (
    <div style={{ display: "flex", width: width + border * 2, height: height + border * 2, padding: border, background: "#FFFFFF", borderRadius: `${width + border}px ${width + border}px ${foot + border}px ${foot + border}px` }}>
      <div style={{ display: "flex", width, height, borderRadius: r, overflow: "hidden", background: MINT_SOFT, alignItems: "center", justifyContent: "center" }}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- also rendered by Satori
          <img src={url} alt="" width={width} height={height} style={{ width, height, objectFit: "cover", objectPosition: "top" }} />
        ) : (
          <div style={{ display: "flex", fontFamily: fonts.body, fontWeight: 700, fontSize: Math.round(width * 0.32), color: INK }}>{initials(name)}</div>
        )}
      </div>
    </div>
  );
}

function numbers(d: CardTemplateProps["doctor"]): { icon: "phone" | "chat"; label: string; value: string }[] {
  const phone = d.phone ?? d.clinics[0]?.phone;
  const wa = d.whatsapp;
  return [
    ...(phone ? [{ icon: "phone" as const, label: wa === phone ? "Call / WhatsApp" : "Call", value: phone }] : []),
    ...(wa && wa !== phone ? [{ icon: "chat" as const, label: "WhatsApp", value: wa }] : []),
  ];
}

/** "Prosthodontist · Dentist": the specialties (the system of medicine is implied for dentists). */
function specialtyLine(d: CardTemplateProps["doctor"]): string {
  return [d.primarySpecialty?.name, ...d.secondarySpecialties.map((s) => s.name)].filter(Boolean).slice(0, 2).join(" · ") || "Dentist";
}

// Print: 1004 × 650

function Row({ icon, children, strong }: { icon: keyof typeof ICONS; children: React.ReactNode; strong?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginTop: 10 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: 34, background: strong ? INK : MINT_SOFT, marginRight: 14 }}>
        <Icon name={icon} size={17} color={strong ? MINT : INK} />
      </div>
      <div style={{ display: "flex", fontSize: strong ? 25 : 18, fontWeight: strong ? 800 : 400, color: strong ? INK : TEXT }}>{children}</div>
    </div>
  );
}

function PrintCard({ doctor: d, qr, fonts, photoUrl, devBanner, links }: CardTemplateProps) {
  const { width, height } = CARD_SIZE.print;
  const clinic = d.clinics[0];
  const reg = [d.registration.council, d.registration.number].filter(Boolean).join(" · ");
  return (
    <div style={{ width, height, display: "flex", background: "#FFFFFF", color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}

      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 52, top: 44, width: 560 }}>
        <div style={{ display: "flex", alignItems: "center", alignSelf: "flex-start", padding: "6px 14px 6px 6px", borderRadius: 30, background: ICE, border: `1.5px solid ${LINE}` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 26, height: 26, borderRadius: 26, background: MINT }}>
            <Tooth size={15} color={INK} />
          </div>
          <div style={{ display: "flex", fontSize: 13, fontWeight: 700, letterSpacing: 2.5, color: LEAF, marginLeft: 10 }}>{clip(specialtyLine(d), 34).toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", position: "relative", alignSelf: "flex-start", marginTop: 16 }}>
          <div style={{ display: "flex", position: "absolute", left: -4, right: -4, bottom: 6, height: 18, background: MINT, borderRadius: 4 }} />
          <div style={{ display: "flex", fontWeight: 700, fontSize: nameSize(d.fullName, 54), letterSpacing: -2, color: INK, lineHeight: 1.05 }}>{d.fullName}</div>
        </div>
        {d.degreesLine && <div style={{ display: "flex", fontSize: 18, color: MUTED, marginTop: 10 }}>{clip(d.degreesLine, 52)}</div>}
      </div>

      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 52, top: 314, width: 560 }}>
        {numbers(d).map((n) => (
          <Row key={n.label} icon={n.icon} strong={n.icon === "phone"}>
            {formatPhone(n.value)}
          </Row>
        ))}
        {clinic && <Row icon="pin">{clip(`${clinic.name}, ${clinic.area.name}`, 44)}</Row>}
        {clinic && openDaysSummary(clinic.timings) && <Row icon="clock">{clip(openDaysSummary(clinic.timings).split(" | ")[0] ?? "", 52)}</Row>}
        <Row icon="globe">{clip(shortUrl(qr.url), 44)}</Row>
        {reg && <div style={{ display: "flex", fontSize: 13, color: MUTED, marginTop: 12 }}>Reg. {clip(reg, 64)}</div>}
      </div>

      {/* The mint panel: arch portrait, then the QR code */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "absolute", right: 0, top: 0, width: 352, height, background: MINT, borderRadius: "48px 0 0 48px", paddingTop: 34 }}>
        <Arch url={photoUrl} name={d.fullName} width={176} height={226} border={8} fonts={fonts} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "absolute", left: 0, right: 0, bottom: 30 }}>
          <div style={{ display: "flex", padding: 8, background: "#FFFFFF", borderRadius: 16 }}>
            <QrBlock qr={qr} px={112} radius={8} color={INK} />
          </div>
          <div style={{ display: "flex", fontSize: 12, fontWeight: 700, color: MINT, marginTop: 9, letterSpacing: 3, padding: "4px 12px", borderRadius: 20, background: INK }}>SCAN TO BOOK</div>
        </div>
      </div>
      {/* Buttons, at a fixed place in the free band (the print PDF puts links on them). */}
      <ActionDock actions={doctorCardActions(d)} dock={PRINT_DOCK} style={DOCK_STYLE(fonts)} links={links} small />
    </div>
  );
}

// Phone: 1080 × 1920

function PhoneRow({ icon, label, value, last }: { icon: keyof typeof ICONS; label: string; value: string; last?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", padding: "18px 0", borderBottom: last ? "none" : `2px solid ${LINE}` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 76, height: 76, borderRadius: 76, background: icon === "phone" ? INK : MINT_SOFT, marginRight: 28 }}>
        <Icon name={icon} size={34} color={icon === "phone" ? MINT : INK} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 4, color: MUTED }}>{label.toUpperCase()}</div>
        <div style={{ display: "flex", fontSize: value.length > 38 ? 31 : 36, fontWeight: 700, color: INK, marginTop: 4, lineHeight: 1.25 }}>{value}</div>
      </div>
    </div>
  );
}

function PhoneCard({ doctor: d, qr, fonts, photoUrl, devBanner, links }: CardTemplateProps) {
  const { width, height } = CARD_SIZE.phone;
  const clinic = d.clinics[0];
  const hours = clinic ? (openDaysSummary(clinic.timings).split(" | ")[0] ?? "") : "";
  const rows: { icon: keyof typeof ICONS; label: string; value: string }[] = [
    ...numbers(d).map((n) => ({ icon: n.icon, label: n.label, value: formatPhone(n.value) })),
    ...(clinic ? [{ icon: "pin" as const, label: clip(clinic.name, 30), value: clip(`${clinic.area.name}, ${clinic.city.name}`, 40) }] : []),
    ...(hours ? [{ icon: "clock" as const, label: "Clinic hours", value: clip(hours, 50) }] : []),
  ].slice(0, 4);
  const reg = [d.registration.council, d.registration.number].filter(Boolean).join(" · ");
  return (
    <div style={{ width, height, display: "flex", flexDirection: "column", background: "#FFFFFF", color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", height: HEADER, padding: "48px 80px 0", backgroundImage: `linear-gradient(180deg, ${MINT} 0%, ${MINT_SOFT} 100%)`, borderRadius: "0 0 64px 64px", position: "relative", overflow: "hidden" }}>
        {/* Two soft white circles behind the arch */}
        <div style={{ display: "flex", position: "absolute", left: -180, top: 140, width: 520, height: 520, borderRadius: 520, background: "rgba(255,255,255,0.22)" }} />
        <div style={{ display: "flex", position: "absolute", right: -200, top: -120, width: 560, height: 560, borderRadius: 560, background: "rgba(255,255,255,0.18)" }} />
        <div style={{ display: "flex", alignItems: "center", alignSelf: "stretch", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 60, height: 60, borderRadius: 60, background: INK }}>
              <Tooth size={30} color={MINT} />
            </div>
            <div style={{ display: "flex", fontSize: 23, fontWeight: 700, letterSpacing: 5, color: INK, marginLeft: 20 }}>DIGITAL VISITING CARD</div>
          </div>
        </div>
        <div style={{ display: "flex", position: "relative", marginTop: 30 }}>
          <Arch url={photoUrl} name={d.fullName} width={300} height={380} border={12} fonts={fonts} />
          <div style={{ display: "flex", position: "absolute", left: -220, right: -220, bottom: -22, justifyContent: "center" }}>
            <div style={{ display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 3, color: MINT, background: INK, borderRadius: 40, padding: "10px 24px" }}>{clip(specialtyLine(d), 28).toUpperCase()}</div>
          </div>
        </div>
        <div style={{ display: "flex", fontWeight: 700, fontSize: nameSize(d.fullName, 78), letterSpacing: -3, lineHeight: 1.02, color: INK, marginTop: 46 }}>{d.fullName}</div>
        {d.degreesLine && <div style={{ display: "flex", fontSize: 26, color: INK, marginTop: 12 }}>{clip(d.degreesLine, 58)}</div>}
        {reg && <div style={{ display: "flex", fontSize: 21, color: "rgba(12,51,38,0.65)", marginTop: 6 }}>Reg. {clip(reg, 60)}</div>}
      </div>

      {/* Contact rows, under the buttons with clear space */}
      <div style={{ display: "flex", flexDirection: "column", padding: "0 80px", marginTop: BELOW_DOCK - 18 }}>
        {rows.map((r, i) => (
          <PhoneRow key={`${r.label}-${i}`} icon={r.icon} label={r.label} value={r.value} last={i === rows.length - 1} />
        ))}
      </div>

      <div style={{ display: "flex", flex: 1, minHeight: 20 }} />
      <div style={{ display: "flex", alignItems: "center", margin: "0 80px", padding: 28, background: ICE, border: `2px solid ${LINE}`, borderRadius: 36 }}>
        <div style={{ display: "flex", padding: 8, background: "#FFFFFF", borderRadius: 18 }}>
          <QrBlock qr={qr} px={170} radius={10} color={INK} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 36, flex: 1 }}>
          <div style={{ display: "flex", fontWeight: 700, fontSize: 40, letterSpacing: -1, lineHeight: 1.08, color: INK }}>Scan to visit my website</div>
          <div style={{ display: "flex", fontSize: 26, color: MUTED, marginTop: 10, lineHeight: 1.35 }}>Timings, directions and appointment requests.</div>
          <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: LEAF, marginTop: 12 }}>{clip(shortUrl(qr.url), 34)}</div>
        </div>
      </div>
      <div style={{ display: "flex", flex: 1, minHeight: 20 }} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: FOOTER, background: INK, color: "#FFFFFF", fontSize: 24 }}>
        <div style={{ display: "flex", fontWeight: 700, fontSize: 28 }}>MediReach</div>
        <div style={{ display: "flex", marginLeft: 16, color: "rgba(255,255,255,0.6)" }}>{ROOT_HOSTNAME}</div>
      </div>
      {/* Buttons on the header's edge, at a fixed place (the PDF links line up with them). Last, so they draw on top. */}
      <ActionDock actions={doctorCardActions(d)} dock={PHONE_DOCK} style={DOCK_STYLE(fonts)} links={links} />
    </div>
  );
}

export default function CardT11(props: CardTemplateProps) {
  return props.variant === "print" ? <PrintCard {...props} /> : <PhoneCard {...props} />;
}
