import { formatPhone } from "@/lib/phone";
import { ROOT_HOSTNAME } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { clip, Icon, QrBlock, shortUrl, type ICONS } from "@/templates/card/parts";
import { DevBanner } from "@/templates/DevBanner";
import { ActionDock, BELOW_DOCK, dockOnHeader, doctorCardActions, printDock, type DockStyle } from "@/templates/card/actions";
import { CARD_SIZE, type CardTemplateProps } from "@/templates/types";

/**
 * Visiting card for doctor design "Lumen" (slot t6, dermatologists): pearl
 * and lilac with deep indigo, iris and peach, and the round "lens" photo with
 * its measuring ring, as on the website.
 *
 *  - print (85 × 55 mm): lilac panel on the left with the round photo and the
 *    QR code; name, specialty and contact rows on pearl, wavy skin layers
 *    along the foot.
 *  - phone (1080 × 1920): indigo header with the lens photo and credentials,
 *    the one-tap buttons on its edge, then contact rows and the lilac QR panel.
 *
 * Satori-safe: inline styles, flexbox only, <img> and inline <svg>.
 */

const INK = "#231C47";
const INK_2 = "#342A63";
const IRIS = "#5B3FD0";
const LILAC = "#EEE9FB";
const LILAC_2 = "#D9CFF6";
const PEACH = "#F7A58B";
const PEACH_SOFT = "#FDEDE6";
const PEARL = "#FAF8FC";
const TEXT = "#221C3A";
const MUTED = "#6B6585";
const LINE = "#E6E1F0";

const FOOTER = 96;
/** Phone header height: the same for every doctor, so the buttons on its edge are always in the same place. */
const HEADER = 860;
/** Where the buttons sit on the phone card: on the header's bottom edge, above the contact details (also used for the PDF links). */
export const PHONE_DOCK = dockOnHeader(HEADER, 80);
/** Where the buttons sit on the print card: the free band between the name and the contact rows. */
export const PRINT_DOCK = printDock(372, 960, 222);
const DOCK_STYLE = (fonts: CardTemplateProps["fonts"]): DockStyle => ({
  tileBg: "#FFFFFF",
  tileText: INK,
  iconColor: IRIS,
  border: `2px solid ${LINE}`,
  radius: 40,
  shadow: "0 18px 36px -22px rgba(35,28,71,0.5)",
  font: fonts.body,
});

function initials(name: string): string {
  const parts = name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.at(-1)?.[0] ?? "")).toUpperCase();
}

const nameSize = (name: string, base: number) => (name.length > 26 ? Math.round(base * 0.74) : name.length > 20 ? Math.round(base * 0.86) : base);

/** The measuring ring: ticks every 6°, longer every 30°, and a dashed peach circle inside. */
function Ring({ size, color }: { size: number; color: string }) {
  const ticks = Array.from({ length: 60 }, (_, i) => i * 6);
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      {ticks.map((a) => (
        <line
          key={a}
          x1="100"
          y1={a % 30 === 0 ? 2 : 4.5}
          x2="100"
          y2="8"
          stroke={color}
          strokeWidth={a % 30 === 0 ? 1.2 : 0.7}
          strokeLinecap="round"
          transform={`rotate(${a} 100 100)`}
        />
      ))}
      <circle cx="100" cy="100" r="88" fill="none" stroke={PEACH} strokeWidth="0.9" strokeDasharray="2 5" />
    </svg>
  );
}

/** The round photo inside its ring. */
function LensPhoto({ url, name, size, fonts, ring }: { url?: string; name: string; size: number; fonts: CardTemplateProps["fonts"]; ring: string }) {
  const inner = Math.round(size * 0.8);
  return (
    <div style={{ display: "flex", position: "relative", width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", position: "absolute", left: 0, top: 0 }}>
        <Ring size={size} color={ring} />
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: inner,
          height: inner,
          borderRadius: inner,
          overflow: "hidden",
          background: LILAC_2,
          border: `${Math.round(size * 0.025)}px solid #FFFFFF`,
        }}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- also rendered by Satori
          <img src={url} alt="" width={inner} height={inner} style={{ width: inner, height: inner, objectFit: "cover", objectPosition: "top" }} />
        ) : (
          <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: Math.round(inner * 0.32), color: IRIS }}>{initials(name)}</div>
        )}
      </div>
    </div>
  );
}

/** Wavy skin layers along an edge. */
function Layers({ width, height }: { width: number; height: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 1440 60" preserveAspectRatio="none">
      <path d="M0 30 C 160 10, 320 50, 480 30 S 800 10, 960 30 S 1280 50, 1440 30 V60 H0Z" fill={LILAC_2} />
      <path d="M0 38 C 180 22, 360 58, 540 38 S 900 20, 1080 38 S 1300 52, 1440 40 V60 H0Z" fill={PEACH_SOFT} />
      <path d="M0 48 C 200 36, 400 60, 600 48 S 1000 36, 1200 48 S 1380 56, 1440 50 V60 H0Z" fill={LILAC} />
    </svg>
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

function specialtyLine(d: CardTemplateProps["doctor"]): string {
  const spec = d.primarySpecialty?.name ?? "";
  const sys = d.systemLabel && !spec.toLowerCase().includes(d.systemLabel.toLowerCase()) ? d.systemLabel : "";
  return [spec, sys].filter(Boolean).join(" · ");
}

// Print: 1004 × 650

function Row({ icon, children, strong }: { icon: keyof typeof ICONS; children: React.ReactNode; strong?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginTop: 11 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: 36, background: strong ? INK : LILAC, marginRight: 14 }}>
        <Icon name={icon} size={18} color={strong ? PEACH : IRIS} />
      </div>
      <div style={{ display: "flex", fontSize: strong ? 26 : 19, fontWeight: strong ? 700 : 400, color: strong ? INK : TEXT }}>{children}</div>
    </div>
  );
}

function PrintCard({ doctor: d, qr, fonts, photoUrl, devBanner, links }: CardTemplateProps) {
  const { width, height } = CARD_SIZE.print;
  const clinic = d.clinics[0];
  const reg = [d.registration.council, d.registration.number].filter(Boolean).join(" · ");
  const spec = specialtyLine(d);
  return (
    <div style={{ width, height, display: "flex", background: PEARL, color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}
      <div style={{ display: "flex", position: "absolute", left: 0, bottom: 0 }}>
        <Layers width={width} height={44} />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          width: 320,
          padding: "34px 0 58px",
          background: LILAC,
          borderRadius: "0 0 160px 0",
          position: "relative",
        }}
      >
        <LensPhoto url={photoUrl} name={d.fullName} size={236} fonts={fonts} ring={IRIS} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", padding: 7, background: "#FFFFFF", borderRadius: 18 }}>
            <QrBlock qr={qr} px={118} radius={10} color={INK} />
          </div>
          <div style={{ display: "flex", fontSize: 14, fontWeight: 700, color: IRIS, marginTop: 8, letterSpacing: 2 }}>SCAN TO BOOK</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "46px 46px 62px 52px" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", width: 12, height: 12, borderRadius: 12, background: PEACH, marginRight: 12 }} />
          {spec && <div style={{ display: "flex", fontSize: 19, fontWeight: 700, color: IRIS, letterSpacing: 2 }}>{clip(spec.toUpperCase(), 34)}</div>}
        </div>
        <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: nameSize(d.fullName, 50), color: INK, lineHeight: 1.05, marginTop: 14 }}>{d.fullName}</div>
        {d.degreesLine && <div style={{ display: "flex", fontSize: 18, color: MUTED, marginTop: 10 }}>{clip(d.degreesLine, 50)}</div>}
        <div style={{ display: "flex", flex: 1 }} />
        {numbers(d).map((n) => (
          <Row key={n.label} icon={n.icon} strong={n.icon === "phone"}>
            {formatPhone(n.value)}
          </Row>
        ))}
        {clinic && <Row icon="pin">{clip(`${clinic.name}, ${clinic.area.name}, ${clinic.city.name}`, 42)}</Row>}
        {clinic && openDaysSummary(clinic.timings) && <Row icon="clock">{clip(openDaysSummary(clinic.timings).split(" | ")[0] ?? "", 42)}</Row>}
        <Row icon="globe">{clip(shortUrl(qr.url), 40)}</Row>
        {reg && <div style={{ display: "flex", fontSize: 14, color: MUTED, marginTop: 12 }}>Reg. {clip(reg, 62)}</div>}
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
          width: 78,
          height: 78,
          borderRadius: 78,
          background: icon === "phone" ? INK : LILAC,
          marginRight: 28,
        }}
      >
        <Icon name={icon} size={36} color={icon === "phone" ? PEACH : IRIS} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", fontSize: 23, fontWeight: 700, letterSpacing: 3, color: MUTED }}>{label.toUpperCase()}</div>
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
    ...(clinic ? [{ icon: "pin" as const, label: clip(clinic.name, 34), value: clip(`${clinic.area.name}, ${clinic.city.name}`, 40) }] : []),
    ...(hours ? [{ icon: "clock" as const, label: "Clinic hours", value: clip(hours, 44) }] : []),
  ].slice(0, 4);
  const reg = [d.registration.council, d.registration.number].filter(Boolean).join(" · ");
  const spec = specialtyLine(d);
  return (
    <div style={{ width, height, display: "flex", flexDirection: "column", background: PEARL, color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}
      <div style={{ display: "flex", flexDirection: "column", height: HEADER, padding: "62px 80px 0", background: INK, position: "relative", overflow: "hidden" }}>
        <div style={{ display: "flex", position: "absolute", right: -170, top: -150, width: 560, height: 560, borderRadius: 560, background: INK_2 }} />
        <div style={{ display: "flex", position: "absolute", right: 70, top: 300, width: 90, height: 90, borderRadius: 90, background: PEACH }} />
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", width: 16, height: 16, borderRadius: 16, background: PEACH, marginRight: 18 }} />
          <div style={{ display: "flex", fontSize: 26, fontWeight: 700, letterSpacing: 7, color: LILAC_2 }}>DIGITAL VISITING CARD</div>
        </div>
        <div style={{ display: "flex", marginTop: 34, marginLeft: -16 }}>
          <LensPhoto url={photoUrl} name={d.fullName} size={330} fonts={fonts} ring={LILAC_2} />
        </div>
        <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: nameSize(d.fullName, 82), lineHeight: 1.04, color: "#FFFFFF", marginTop: 28 }}>
          {d.fullName}
        </div>
        {spec && <div style={{ display: "flex", fontSize: 38, fontWeight: 700, color: PEACH, marginTop: 14 }}>{spec}</div>}
        {d.degreesLine && <div style={{ display: "flex", fontSize: 29, color: "rgba(255,255,255,0.8)", marginTop: 10 }}>{clip(d.degreesLine, 56)}</div>}
        {reg && <div style={{ display: "flex", fontSize: 23, color: "rgba(255,255,255,0.5)", marginTop: 8 }}>Reg. {clip(reg, 60)}</div>}
      </div>

      {/* Contact rows, under the buttons with clear space */}
      <div style={{ display: "flex", flexDirection: "column", padding: "0 80px", marginTop: BELOW_DOCK - 18 }}>
        {rows.map((r, i) => (
          <PhoneRow key={`${r.label}-${i}`} icon={r.icon} label={r.label} value={r.value} last={i === rows.length - 1} />
        ))}
      </div>

      <div style={{ display: "flex", flex: 1, minHeight: 20 }} />
      <div style={{ display: "flex", alignItems: "center", margin: "0 80px", padding: 28, background: LILAC, borderRadius: 40 }}>
        <div style={{ display: "flex", padding: 8, background: "#FFFFFF", borderRadius: 24 }}>
          <QrBlock qr={qr} px={170} radius={14} color={INK} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 36, flex: 1 }}>
          <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: 44, lineHeight: 1.08, color: INK }}>Scan to visit my website</div>
          <div style={{ display: "flex", fontSize: 26, color: MUTED, marginTop: 10, lineHeight: 1.35 }}>Timings, directions and appointment requests.</div>
          <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: IRIS, marginTop: 12 }}>{clip(shortUrl(qr.url), 34)}</div>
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

export default function CardT6(props: CardTemplateProps) {
  return props.variant === "print" ? <PrintCard {...props} /> : <PhoneCard {...props} />;
}
