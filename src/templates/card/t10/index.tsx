import { formatPhone } from "@/lib/phone";
import { ROOT_HOSTNAME } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { clip, Icon, QrBlock, shortUrl, type ICONS } from "@/templates/card/parts";
import { DevBanner } from "@/templates/DevBanner";
import { ActionDock, BELOW_DOCK, dockOnHeader, doctorCardActions, printDock, type DockStyle } from "@/templates/card/actions";
import { CARD_SIZE, type CardTemplateProps } from "@/templates/types";

/**
 * Visiting card for doctor design "Coral" (slot t10, dentists): deep sea
 * blue, coral and shell white, a Fraunces name over a coral wave and the
 * portrait in a round dental-mirror frame, as on the website.
 *
 *  - print (85 × 55 mm): the name, buttons and contact rows on shell white;
 *    a deep-blue panel on the right with the mirror portrait and the QR code.
 *  - phone (1080 × 1920): a deep-blue header with the mirror portrait and the
 *    name; the one-tap buttons on its edge, then contact rows, a sky QR
 *    panel and the footer.
 *
 * Satori-safe: inline styles, flexbox only, <img> and inline <svg>.
 */

const DEEP = "#0F2F44";
const CORAL = "#F2684F";
const CORAL_INK = "#B33A24";
const SHELL = "#FBF7F2";
const SKY = "#DDEBF4";
const SEA = "#2B6A8E";
const TEXT = "#1B2A35";
const MUTED = "#586977";
const LINE = "#E4DDD3";

const FOOTER = 96;
/** Phone header height: the same for every doctor, so the buttons on its edge are always in the same place. */
const HEADER = 900;
/** Where the buttons sit on the phone card: on the deep-blue header's bottom edge (also used for the PDF links). */
export const PHONE_DOCK = dockOnHeader(HEADER, 80);
/** Where the buttons sit on the print card: the band between the name and the contact rows, left of the blue panel. */
export const PRINT_DOCK = printDock(52, 612, 226);
const DOCK_STYLE = (fonts: CardTemplateProps["fonts"]): DockStyle => ({
  tileBg: "#FFFFFF",
  tileText: DEEP,
  iconColor: SEA,
  border: `2px solid ${LINE}`,
  radius: 20,
  shadow: "0 16px 32px -22px rgba(15,47,68,0.5)",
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

/** The coral wave, drawn under the name. */
function WaveLine({ width, stroke, color = CORAL }: { width: number; stroke: number; color?: string }) {
  const h = Math.round(width / 12);
  return (
    <svg width={width} height={h} viewBox="0 0 300 26">
      <path d="M4 13 C 30 3, 50 3, 76 13 S 122 23, 148 13 S 194 3, 220 13 S 270 23, 296 13" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" />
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

/**
 * The portrait in a round frame with a white ring and a mirror handle running
 * down to the right, ending in a coral dot. `size` is the photo's diameter.
 */
function Mirror({ url, name, size, ring, fonts }: { url?: string; name: string; size: number; ring: number; fonts: CardTemplateProps["fonts"] }) {
  const outer = size + ring * 2;
  const handle = Math.round(size * 0.42);
  const box = outer + handle;
  const r = outer / 2;
  const sx = r + r * 0.7071;
  const end = sx + handle * 0.82;
  const w = Math.max(8, Math.round(size * 0.045));
  return (
    <div style={{ display: "flex", position: "relative", width: box, height: box }}>
      <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={sx} y1={sx} x2={end} y2={end} stroke={SHELL} strokeWidth={w} strokeLinecap="round" />
        <circle cx={end} cy={end} r={w * 0.95} fill={CORAL} />
      </svg>
      <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: outer, height: outer, borderRadius: outer, background: "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", width: size, height: size, borderRadius: size, overflow: "hidden", background: SKY, alignItems: "center", justifyContent: "center" }}>
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element -- also rendered by Satori
            <img src={url} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: "cover", objectPosition: "top" }} />
          ) : (
            <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: Math.round(size * 0.34), color: DEEP }}>{initials(name)}</div>
          )}
        </div>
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

/** "Dentist · Orthodontist": the specialties (the system of medicine is implied for dentists). */
function specialtyLine(d: CardTemplateProps["doctor"]): string {
  return [d.primarySpecialty?.name, ...d.secondarySpecialties.map((s) => s.name)].filter(Boolean).slice(0, 2).join(" · ") || "Dentist";
}

// Print: 1004 × 650

function Row({ icon, children, strong }: { icon: keyof typeof ICONS; children: React.ReactNode; strong?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginTop: 10 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: 34, background: strong ? CORAL : SKY, marginRight: 14 }}>
        <Icon name={icon} size={17} color={DEEP} />
      </div>
      <div style={{ display: "flex", fontSize: strong ? 25 : 18, fontWeight: strong ? 700 : 400, color: strong ? DEEP : TEXT }}>{children}</div>
    </div>
  );
}

function PrintCard({ doctor: d, qr, fonts, photoUrl, devBanner, links }: CardTemplateProps) {
  const { width, height } = CARD_SIZE.print;
  const clinic = d.clinics[0];
  const reg = [d.registration.council, d.registration.number].filter(Boolean).join(" · ");
  return (
    <div style={{ width, height, display: "flex", background: SHELL, color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}

      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 52, top: 44, width: 560 }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 30, height: 30, borderRadius: 30, background: CORAL }}>
            <Tooth size={17} color={DEEP} />
          </div>
          <div style={{ display: "flex", fontSize: 15, fontWeight: 700, letterSpacing: 3, color: CORAL_INK, marginLeft: 12 }}>{clip(specialtyLine(d), 34).toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: nameSize(d.fullName, 52), letterSpacing: -1, color: DEEP, lineHeight: 1.05, marginTop: 14 }}>{d.fullName}</div>
        <div style={{ display: "flex", marginTop: 6 }}>
          <WaveLine width={190} stroke={6} />
        </div>
        {d.degreesLine && <div style={{ display: "flex", fontSize: 18, color: MUTED, marginTop: 6 }}>{clip(d.degreesLine, 52)}</div>}
      </div>

      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 52, top: 314, width: 560 }}>
        {numbers(d).map((n) => (
          <Row key={n.label} icon={n.icon} strong={n.icon === "phone"}>
            {formatPhone(n.value)}
          </Row>
        ))}
        {clinic && <Row icon="pin">{clip(`${clinic.name}, ${clinic.area.name}`, 44)}</Row>}
        {clinic && openDaysSummary(clinic.timings) && <Row icon="clock">{clip(openDaysSummary(clinic.timings).split(" | ")[0] ?? "", 44)}</Row>}
        <Row icon="globe">{clip(shortUrl(qr.url), 44)}</Row>
        {reg && <div style={{ display: "flex", fontSize: 13, color: MUTED, marginTop: 12 }}>Reg. {clip(reg, 64)}</div>}
      </div>

      {/* The deep-blue panel: mirror portrait, then the QR code */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", position: "absolute", right: 0, top: 0, width: 352, height, background: DEEP, borderRadius: "48px 0 0 48px", padding: "34px 0 0 46px" }}>
        <div style={{ display: "flex" }}>
          <Mirror url={photoUrl} name={d.fullName} size={214} ring={10} fonts={fonts} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "absolute", left: 0, right: 0, bottom: 34 }}>
          <div style={{ display: "flex", padding: 8, background: "#FFFFFF", borderRadius: 16 }}>
            <QrBlock qr={qr} px={112} radius={8} color={DEEP} />
          </div>
          <div style={{ display: "flex", fontSize: 12, fontWeight: 700, color: DEEP, marginTop: 9, letterSpacing: 3, padding: "4px 12px", borderRadius: 20, background: CORAL }}>SCAN TO BOOK</div>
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
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 76, height: 76, borderRadius: 76, background: icon === "phone" ? CORAL : SKY, marginRight: 28 }}>
        <Icon name={icon} size={34} color={DEEP} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 4, color: MUTED }}>{label.toUpperCase()}</div>
        <div style={{ display: "flex", fontSize: 36, fontWeight: 700, color: DEEP, marginTop: 4, lineHeight: 1.25 }}>{value}</div>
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
    <div style={{ width, height, display: "flex", flexDirection: "column", background: SHELL, color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}
      <div style={{ display: "flex", flexDirection: "column", height: HEADER, padding: "48px 80px 0", background: DEEP, borderRadius: "0 0 64px 64px", position: "relative", overflow: "hidden" }}>
        {/* Two faint rings, top right */}
        <div style={{ display: "flex", position: "absolute", right: -160, top: -160, width: 520, height: 520, borderRadius: 520, border: "2px solid rgba(255,255,255,0.08)" }} />
        <div style={{ display: "flex", position: "absolute", right: -90, top: -90, width: 380, height: 380, borderRadius: 380, border: "2px solid rgba(255,255,255,0.08)" }} />
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 64, height: 64, borderRadius: 64, background: CORAL }}>
            <Tooth size={34} color={DEEP} />
          </div>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 700, letterSpacing: 5, color: "#FFFFFF", marginLeft: 22 }}>DIGITAL VISITING CARD</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", marginTop: 26 }}>
          <Mirror url={photoUrl} name={d.fullName} size={270} ring={12} fonts={fonts} />
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 10, paddingBottom: 30, flex: 1 }}>
            <div style={{ display: "flex", fontSize: 24, fontWeight: 700, letterSpacing: 4, color: CORAL }}>{clip(specialtyLine(d), 22).toUpperCase()}</div>
            {clinic && <div style={{ display: "flex", fontSize: 28, color: "rgba(255,255,255,0.75)", marginTop: 14 }}>{clip(`${clinic.area.name}, ${clinic.city.name}`, 22)}</div>}
          </div>
        </div>
        <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: nameSize(d.fullName, 84), letterSpacing: -2, lineHeight: 1.02, color: "#FFFFFF", marginTop: 4 }}>{d.fullName}</div>
        <div style={{ display: "flex", marginTop: 8 }}>
          <WaveLine width={300} stroke={7} />
        </div>
        {d.degreesLine && <div style={{ display: "flex", fontSize: 27, color: "#FFFFFF", marginTop: 12 }}>{clip(d.degreesLine, 58)}</div>}
        {reg && <div style={{ display: "flex", fontSize: 22, color: "rgba(255,255,255,0.6)", marginTop: 6 }}>Reg. {clip(reg, 60)}</div>}
      </div>

      {/* Contact rows, under the buttons with clear space */}
      <div style={{ display: "flex", flexDirection: "column", padding: "0 80px", marginTop: BELOW_DOCK - 18 }}>
        {rows.map((r, i) => (
          <PhoneRow key={`${r.label}-${i}`} icon={r.icon} label={r.label} value={r.value} last={i === rows.length - 1} />
        ))}
      </div>

      <div style={{ display: "flex", flex: 1, minHeight: 20 }} />
      <div style={{ display: "flex", alignItems: "center", margin: "0 80px", padding: 28, background: SKY, borderRadius: 32 }}>
        <div style={{ display: "flex", padding: 8, background: "#FFFFFF", borderRadius: 18 }}>
          <QrBlock qr={qr} px={170} radius={10} color={DEEP} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 36, flex: 1 }}>
          <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: 42, lineHeight: 1.08, color: DEEP }}>Scan to visit my website</div>
          <div style={{ display: "flex", fontSize: 26, color: MUTED, marginTop: 10, lineHeight: 1.35 }}>Timings, directions and appointment requests.</div>
          <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: CORAL_INK, marginTop: 12 }}>{clip(shortUrl(qr.url), 34)}</div>
        </div>
      </div>
      <div style={{ display: "flex", flex: 1, minHeight: 20 }} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: FOOTER, background: DEEP, color: "#FFFFFF", fontSize: 24 }}>
        <div style={{ display: "flex", fontWeight: 700, fontSize: 28 }}>MediReach</div>
        <div style={{ display: "flex", marginLeft: 16, color: "rgba(255,255,255,0.6)" }}>{ROOT_HOSTNAME}</div>
      </div>
      {/* Buttons on the header's edge, at a fixed place (the PDF links line up with them). Last, so they draw on top. */}
      <ActionDock actions={doctorCardActions(d)} dock={PHONE_DOCK} style={DOCK_STYLE(fonts)} links={links} />
    </div>
  );
}

export default function CardT10(props: CardTemplateProps) {
  return props.variant === "print" ? <PrintCard {...props} /> : <PhoneCard {...props} />;
}
