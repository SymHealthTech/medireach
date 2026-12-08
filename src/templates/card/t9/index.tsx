import { formatPhone } from "@/lib/phone";
import { ROOT_HOSTNAME } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { clip, Icon, QrBlock, shortUrl, type ICONS } from "@/templates/card/parts";
import { DevBanner } from "@/templates/DevBanner";
import { ActionDock, BELOW_DOCK, dockOnHeader, doctorCardActions, printDock, type DockStyle } from "@/templates/card/actions";
import { CARD_SIZE, type CardTemplateProps } from "@/templates/types";

/**
 * Visiting card for doctor design "Zest" (slot t9, dentists): near-black,
 * lime and chalk white, bold sans type, the lime smile and the tooth mark,
 * as on the website.
 *
 *  - print (85 × 55 mm): a lime panel on the left with the portrait and the
 *    tooth mark; the name with a smile under it, buttons and contact rows on
 *    chalk; the QR code bottom right.
 *  - phone (1080 × 1920): a lime header with the portrait and the name; the
 *    one-tap buttons on its edge, then contact rows, a near-black QR panel
 *    and the footer.
 *
 * Satori-safe: inline styles, flexbox only, <img> and inline <svg>.
 */

const INK = "#111511";
const LIME = "#C8F04A";
const LEAF = "#3D6912";
const CHALK = "#F6F7F2";
const MIST = "#E9EDE0";
const TEXT = "#171A16";
const MUTED = "#5B6256";
const LINE = "#DDE2D3";

const FOOTER = 96;
/** Phone header height: the same for every doctor, so the buttons on its edge are always in the same place. */
const HEADER = 900;
/** Where the buttons sit on the phone card: on the lime header's bottom edge (also used for the PDF links). */
export const PHONE_DOCK = dockOnHeader(HEADER, 80);
/** Where the buttons sit on the print card: the band between the name and the contact rows, right of the lime panel. */
export const PRINT_DOCK = printDock(372, 960, 236);
const DOCK_STYLE = (fonts: CardTemplateProps["fonts"]): DockStyle => ({
  tileBg: "#FFFFFF",
  tileText: INK,
  iconColor: LEAF,
  border: `2px solid ${LINE}`,
  radius: 20,
  shadow: "0 16px 32px -22px rgba(17,21,17,0.5)",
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

/** The lime smile, drawn under the name. */
function SmileLine({ width, stroke }: { width: number; stroke: number }) {
  const h = Math.round(width / 9);
  return (
    <svg width={width} height={h} viewBox="0 0 300 34">
      <path d="M6 6 C 80 34, 220 34, 294 6" fill="none" stroke={LIME} strokeWidth={stroke} strokeLinecap="round" />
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

/** The portrait, or the initials on near-black. */
function Photo({ url, name, width, height, radius, fonts }: { url?: string; name: string; width: number; height: number; radius: string | number; fonts: CardTemplateProps["fonts"] }) {
  return (
    <div style={{ display: "flex", width, height, borderRadius: radius, overflow: "hidden", background: url ? MIST : INK, alignItems: "center", justifyContent: "center" }}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- also rendered by Satori
        <img src={url} alt="" width={width} height={height} style={{ width, height, objectFit: "cover", objectPosition: "top" }} />
      ) : (
        <div style={{ display: "flex", fontFamily: fonts.body, fontWeight: 700, fontSize: Math.round(width * 0.36), letterSpacing: -4, color: LIME }}>{initials(name)}</div>
      )}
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

/** "Dentist · Endodontist": the specialties (the system of medicine is implied for dentists). */
function specialtyLine(d: CardTemplateProps["doctor"]): string {
  return [d.primarySpecialty?.name, ...d.secondarySpecialties.map((s) => s.name)].filter(Boolean).slice(0, 2).join(" · ") || "Dentist";
}

// Print: 1004 × 650

function Row({ icon, children, strong }: { icon: keyof typeof ICONS; children: React.ReactNode; strong?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginTop: 10 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: 12, background: strong ? INK : MIST, marginRight: 14 }}>
        <Icon name={icon} size={17} color={strong ? LIME : LEAF} />
      </div>
      <div style={{ display: "flex", fontSize: strong ? 25 : 18, fontWeight: strong ? 700 : 400, color: strong ? INK : TEXT }}>{children}</div>
    </div>
  );
}

function PrintCard({ doctor: d, qr, fonts, photoUrl, devBanner, links }: CardTemplateProps) {
  const { width, height } = CARD_SIZE.print;
  const clinic = d.clinics[0];
  const reg = [d.registration.council, d.registration.number].filter(Boolean).join(" · ");
  return (
    <div style={{ width, height, display: "flex", background: CHALK, color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}
      {/* The lime panel with the portrait */}
      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 0, top: 0, width: 326, height, background: LIME, borderRadius: "0 48px 48px 0", padding: "34px 30px" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 13, background: INK }}>
            <Tooth size={22} color={LIME} />
          </div>
          <div style={{ display: "flex", fontSize: 15, fontWeight: 700, letterSpacing: 3, color: INK, marginLeft: 12 }}>DENTAL CARE</div>
        </div>
        <div style={{ display: "flex", marginTop: 26 }}>
          <Photo url={photoUrl} name={d.fullName} width={266} height={480} radius="80px 28px 28px 28px" fonts={fonts} />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 372, top: 44, width: 590 }}>
        <div style={{ display: "flex", fontSize: 16, fontWeight: 700, letterSpacing: 3, color: LEAF }}>{clip(specialtyLine(d), 34).toUpperCase()}</div>
        <div style={{ display: "flex", fontWeight: 700, fontSize: nameSize(d.fullName, 50), letterSpacing: -2, color: INK, lineHeight: 1.05, marginTop: 10 }}>{d.fullName}</div>
        <div style={{ display: "flex", marginTop: 4 }}>
          <SmileLine width={180} stroke={10} />
        </div>
        {d.degreesLine && <div style={{ display: "flex", fontSize: 18, color: MUTED, marginTop: 4 }}>{clip(d.degreesLine, 52)}</div>}
      </div>

      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 372, top: 320, width: 430 }}>
        {numbers(d).map((n) => (
          <Row key={n.label} icon={n.icon} strong={n.icon === "phone"}>
            {formatPhone(n.value)}
          </Row>
        ))}
        {clinic && <Row icon="pin">{clip(`${clinic.name}, ${clinic.area.name}`, 34)}</Row>}
        {clinic && openDaysSummary(clinic.timings) && <Row icon="clock">{clip(openDaysSummary(clinic.timings).split(" | ")[0] ?? "", 34)}</Row>}
        <Row icon="globe">{clip(shortUrl(qr.url), 34)}</Row>
        {reg && <div style={{ display: "flex", fontSize: 13, color: MUTED, marginTop: 12 }}>Reg. {clip(reg, 56)}</div>}
      </div>

      {/* QR, bottom right */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "absolute", right: 40, bottom: 40 }}>
        <div style={{ display: "flex", padding: 8, background: "#FFFFFF", borderRadius: 18, border: `3px solid ${INK}` }}>
          <QrBlock qr={qr} px={124} radius={8} color={INK} />
        </div>
        <div style={{ display: "flex", fontSize: 12, fontWeight: 700, color: INK, marginTop: 9, letterSpacing: 3, padding: "4px 10px", borderRadius: 20, background: LIME }}>SCAN TO BOOK</div>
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
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 76,
          height: 76,
          borderRadius: 24,
          background: icon === "phone" ? INK : MIST,
          marginRight: 28,
        }}
      >
        <Icon name={icon} size={34} color={icon === "phone" ? LIME : LEAF} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 4, color: MUTED }}>{label.toUpperCase()}</div>
        <div style={{ display: "flex", fontSize: 36, fontWeight: 700, color: INK, marginTop: 4, lineHeight: 1.25 }}>{value}</div>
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
    ...(hours ? [{ icon: "clock" as const, label: "Clinic hours", value: clip(hours, 44) }] : []),
  ].slice(0, 4);
  const reg = [d.registration.council, d.registration.number].filter(Boolean).join(" · ");
  return (
    <div style={{ width, height, display: "flex", flexDirection: "column", background: CHALK, color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}
      <div style={{ display: "flex", flexDirection: "column", height: HEADER, padding: "60px 80px 0", background: LIME, borderRadius: "0 0 64px 64px", position: "relative", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 64, height: 64, borderRadius: 20, background: INK }}>
            <Tooth size={36} color={LIME} />
          </div>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 700, letterSpacing: 5, color: INK, marginLeft: 22 }}>DIGITAL VISITING CARD</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", marginTop: 28 }}>
          <Photo url={photoUrl} name={d.fullName} width={360} height={396} radius="120px 36px 36px 36px" fonts={fonts} />
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 40, paddingBottom: 8, flex: 1 }}>
            <div style={{ display: "flex", fontSize: 24, fontWeight: 700, letterSpacing: 4, color: INK }}>{clip(specialtyLine(d), 24).toUpperCase()}</div>
            {clinic && <div style={{ display: "flex", fontSize: 28, color: INK, marginTop: 14, opacity: 0.75 }}>{clip(`${clinic.area.name}, ${clinic.city.name}`, 24)}</div>}
          </div>
        </div>
        <div style={{ display: "flex", fontWeight: 700, fontSize: nameSize(d.fullName, 84), letterSpacing: -3, lineHeight: 1.02, color: INK, marginTop: 26 }}>{d.fullName}</div>
        <div style={{ display: "flex", marginTop: 2 }}>
          <svg width={300} height={34} viewBox="0 0 300 34">
            <path d="M6 6 C 80 34, 220 34, 294 6" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          </svg>
        </div>
        {d.degreesLine && <div style={{ display: "flex", fontSize: 27, color: INK, marginTop: 12 }}>{clip(d.degreesLine, 58)}</div>}
        {reg && <div style={{ display: "flex", fontSize: 22, color: INK, opacity: 0.65, marginTop: 6 }}>Reg. {clip(reg, 60)}</div>}
      </div>

      {/* Contact rows, under the buttons with clear space */}
      <div style={{ display: "flex", flexDirection: "column", padding: "0 80px", marginTop: BELOW_DOCK - 18 }}>
        {rows.map((r, i) => (
          <PhoneRow key={`${r.label}-${i}`} icon={r.icon} label={r.label} value={r.value} last={i === rows.length - 1} />
        ))}
      </div>

      <div style={{ display: "flex", flex: 1, minHeight: 20 }} />
      <div style={{ display: "flex", alignItems: "center", margin: "0 80px", padding: 28, background: INK, borderRadius: 32 }}>
        <div style={{ display: "flex", padding: 8, background: "#FFFFFF", borderRadius: 18 }}>
          <QrBlock qr={qr} px={170} radius={10} color={INK} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 36, flex: 1 }}>
          <div style={{ display: "flex", fontWeight: 700, fontSize: 42, letterSpacing: -1, lineHeight: 1.08, color: "#FFFFFF" }}>Scan to visit my website</div>
          <div style={{ display: "flex", fontSize: 26, color: "rgba(255,255,255,0.65)", marginTop: 10, lineHeight: 1.35 }}>Timings, directions and appointment requests.</div>
          <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: LIME, marginTop: 12 }}>{clip(shortUrl(qr.url), 34)}</div>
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

export default function CardT9(props: CardTemplateProps) {
  return props.variant === "print" ? <PrintCard {...props} /> : <PhoneCard {...props} />;
}
