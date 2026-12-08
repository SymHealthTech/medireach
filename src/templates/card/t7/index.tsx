import { formatPhone } from "@/lib/phone";
import { ROOT_HOSTNAME } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { clip, Icon, QrBlock, shortUrl, type ICONS } from "@/templates/card/parts";
import { DevBanner } from "@/templates/DevBanner";
import { ActionDock, BELOW_DOCK, dockOnHeader, doctorCardActions, printDock, type DockStyle } from "@/templates/card/actions";
import { CARD_SIZE, type CardTemplateProps } from "@/templates/types";

/**
 * Visiting card for doctor design "Blush" (slot t7, dermatologists): deep
 * wine, rose, blush and cream with antique gold, and the portrait in an arch,
 * as on the website.
 *
 *  - print (85 × 55 mm): cream, with a wine arch rising on the right that
 *    holds the portrait and the QR code; name, specialty and contact rows on
 *    the left.
 *  - phone (1080 × 1920): wine header with the arched portrait and the name
 *    in the middle, the one-tap buttons on its edge, then contact rows and
 *    the blush QR panel.
 *
 * Satori-safe: inline styles, flexbox only, <img> and inline <svg>.
 */

const WINE = "#3F1020";
const WINE_2 = "#5A1A2F";
const ROSE = "#C2334D";
const BLUSH = "#F8E3DF";
const BLUSH_2 = "#F0CBC4";
const CREAM = "#FCF7F2";
const GOLD = "#B8894A";
const GOLD_SOFT = "#E6CF9F";
const TEXT = "#2B1A1F";
const MUTED = "#7A6267";
const LINE = "#EDDCD5";

const FOOTER = 96;
/** Phone header height: the same for every doctor, so the buttons on its edge are always in the same place. */
const HEADER = 880;
/** Where the buttons sit on the phone card: on the header's bottom edge, above the contact details (also used for the PDF links). */
export const PHONE_DOCK = dockOnHeader(HEADER, 80);
/** Where the buttons sit on the print card: the free band between the name and the contact rows, left of the arch. */
export const PRINT_DOCK = printDock(52, 640, 226);
const DOCK_STYLE = (fonts: CardTemplateProps["fonts"]): DockStyle => ({
  tileBg: "#FFFFFF",
  tileText: WINE,
  iconColor: ROSE,
  border: `2px solid ${LINE}`,
  radius: 22,
  shadow: "0 18px 36px -22px rgba(63,16,32,0.5)",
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

/** A four-pointed gold sparkle. */
function Sparkle({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d="M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z" fill={color} />
    </svg>
  );
}

/** The portrait in an arch with a fine gold line, offset behind it. */
function ArchPhoto({ url, name, width, height, fonts, line }: { url?: string; name: string; width: number; height: number; fonts: CardTemplateProps["fonts"]; line: string }) {
  const off = Math.round(width * 0.06);
  const radius = `${width / 2}px ${width / 2}px ${Math.round(width * 0.08)}px ${Math.round(width * 0.08)}px`;
  return (
    <div style={{ display: "flex", position: "relative", width: width + off, height: height + off }}>
      <div style={{ display: "flex", position: "absolute", left: off, top: 0, width, height, borderRadius: radius, border: `2px solid ${line}` }} />
      <div
        style={{
          display: "flex",
          position: "absolute",
          left: 0,
          top: off,
          width,
          height,
          borderRadius: radius,
          overflow: "hidden",
          background: BLUSH,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- also rendered by Satori
          <img src={url} alt="" width={width} height={height} style={{ width, height, objectFit: "cover", objectPosition: "top" }} />
        ) : (
          <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: Math.round(width * 0.34), color: ROSE }}>{initials(name)}</div>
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

function specialtyLine(d: CardTemplateProps["doctor"]): string {
  const spec = d.primarySpecialty?.name ?? "";
  const sys = d.systemLabel && !spec.toLowerCase().includes(d.systemLabel.toLowerCase()) ? d.systemLabel : "";
  return [spec, sys].filter(Boolean).join(" · ");
}

// Print: 1004 × 650

function Row({ icon, children, strong }: { icon: keyof typeof ICONS; children: React.ReactNode; strong?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginTop: 11 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: 12, background: strong ? WINE : BLUSH, marginRight: 14 }}>
        <Icon name={icon} size={18} color={strong ? GOLD_SOFT : ROSE} />
      </div>
      <div style={{ display: "flex", fontSize: strong ? 26 : 19, fontWeight: strong ? 700 : 400, color: strong ? WINE : TEXT }}>{children}</div>
    </div>
  );
}

function PrintCard({ doctor: d, qr, fonts, photoUrl, devBanner, links }: CardTemplateProps) {
  const { width, height } = CARD_SIZE.print;
  const clinic = d.clinics[0];
  const reg = [d.registration.council, d.registration.number].filter(Boolean).join(" · ");
  const spec = specialtyLine(d);
  return (
    <div style={{ width, height, display: "flex", background: CREAM, color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}
      {/* The wine arch on the right, with the portrait and QR code */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          position: "absolute",
          right: 34,
          top: 30,
          width: 290,
          height: height - 30,
          padding: "34px 0 0",
          background: WINE,
          borderRadius: "145px 145px 0 0",
        }}
      >
        <ArchPhoto url={photoUrl} name={d.fullName} width={190} height={226} fonts={fonts} line={GOLD_SOFT} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 26 }}>
          <div style={{ display: "flex", padding: 7, background: "#FFFFFF", borderRadius: 16 }}>
            <QrBlock qr={qr} px={128} radius={8} color={WINE} />
          </div>
          <div style={{ display: "flex", fontSize: 14, fontWeight: 700, color: GOLD_SOFT, marginTop: 10, letterSpacing: 2 }}>SCAN TO BOOK</div>
        </div>
      </div>
      <div style={{ display: "flex", position: "absolute", right: 300, top: 40 }}>
        <Sparkle size={26} color={GOLD} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", width: 640, padding: "46px 20px 40px 52px" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <Sparkle size={16} color={GOLD} />
          {spec && <div style={{ display: "flex", fontSize: 19, fontWeight: 700, color: ROSE, letterSpacing: 2, marginLeft: 12 }}>{clip(spec.toUpperCase(), 30)}</div>}
        </div>
        <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: nameSize(d.fullName, 52), color: WINE, lineHeight: 1.05, marginTop: 14 }}>{d.fullName}</div>
        {d.degreesLine && <div style={{ display: "flex", fontSize: 18, color: MUTED, marginTop: 10 }}>{clip(d.degreesLine, 48)}</div>}
        <div style={{ display: "flex", flex: 1 }} />
        {numbers(d).map((n) => (
          <Row key={n.label} icon={n.icon} strong={n.icon === "phone"}>
            {formatPhone(n.value)}
          </Row>
        ))}
        {clinic && <Row icon="pin">{clip(`${clinic.name}, ${clinic.area.name}`, 40)}</Row>}
        {clinic && openDaysSummary(clinic.timings) && <Row icon="clock">{clip(openDaysSummary(clinic.timings).split(" | ")[0] ?? "", 40)}</Row>}
        <Row icon="globe">{clip(shortUrl(qr.url), 38)}</Row>
        {reg && <div style={{ display: "flex", fontSize: 14, color: MUTED, marginTop: 12 }}>Reg. {clip(reg, 60)}</div>}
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
          borderRadius: 24,
          background: icon === "phone" ? WINE : BLUSH,
          marginRight: 28,
        }}
      >
        <Icon name={icon} size={36} color={icon === "phone" ? GOLD_SOFT : ROSE} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", fontSize: 23, fontWeight: 700, letterSpacing: 3, color: GOLD }}>{label.toUpperCase()}</div>
        <div style={{ display: "flex", fontSize: 36, fontWeight: 700, color: WINE, marginTop: 4, lineHeight: 1.25 }}>{value}</div>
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
    <div style={{ width, height, display: "flex", flexDirection: "column", background: CREAM, color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", height: HEADER, padding: "58px 70px 0", background: WINE, position: "relative", overflow: "hidden" }}>
        <div style={{ display: "flex", position: "absolute", left: -220, top: 180, width: 520, height: 520, borderRadius: 520, background: WINE_2 }} />
        <div style={{ display: "flex", position: "absolute", right: 90, top: 150 }}>
          <Sparkle size={44} color={GOLD_SOFT} />
        </div>
        <div style={{ display: "flex", position: "absolute", left: 120, top: 430 }}>
          <Sparkle size={26} color={BLUSH_2} />
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <Sparkle size={20} color={GOLD} />
          <div style={{ display: "flex", fontSize: 25, fontWeight: 700, letterSpacing: 7, color: GOLD_SOFT, margin: "0 18px" }}>DIGITAL VISITING CARD</div>
          <Sparkle size={20} color={GOLD} />
        </div>
        <div style={{ display: "flex", marginTop: 38 }}>
          <ArchPhoto url={photoUrl} name={d.fullName} width={290} height={344} fonts={fonts} line={GOLD} />
        </div>
        <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: nameSize(d.fullName, 78), lineHeight: 1.04, color: "#FFFFFF", marginTop: 30, textAlign: "center" }}>
          {d.fullName}
        </div>
        {spec && <div style={{ display: "flex", fontSize: 36, fontWeight: 700, color: BLUSH_2, marginTop: 12 }}>{spec}</div>}
        {d.degreesLine && <div style={{ display: "flex", fontSize: 27, color: "rgba(255,255,255,0.8)", marginTop: 8, textAlign: "center" }}>{clip(d.degreesLine, 58)}</div>}
        {reg && <div style={{ display: "flex", fontSize: 22, color: "rgba(255,255,255,0.5)", marginTop: 6 }}>Reg. {clip(reg, 60)}</div>}
      </div>

      {/* Contact rows, under the buttons with clear space */}
      <div style={{ display: "flex", flexDirection: "column", padding: "0 80px", marginTop: BELOW_DOCK - 18 }}>
        {rows.map((r, i) => (
          <PhoneRow key={`${r.label}-${i}`} icon={r.icon} label={r.label} value={r.value} last={i === rows.length - 1} />
        ))}
      </div>

      <div style={{ display: "flex", flex: 1, minHeight: 20 }} />
      <div style={{ display: "flex", alignItems: "center", margin: "0 80px", padding: 28, background: BLUSH, borderRadius: 32, border: `2px dashed ${GOLD}` }}>
        <div style={{ display: "flex", padding: 8, background: "#FFFFFF", borderRadius: 20 }}>
          <QrBlock qr={qr} px={170} radius={10} color={WINE} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 36, flex: 1 }}>
          <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: 44, lineHeight: 1.08, color: WINE }}>Scan to visit my website</div>
          <div style={{ display: "flex", fontSize: 26, color: MUTED, marginTop: 10, lineHeight: 1.35 }}>Timings, directions and appointment requests.</div>
          <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: ROSE, marginTop: 12 }}>{clip(shortUrl(qr.url), 34)}</div>
        </div>
      </div>
      <div style={{ display: "flex", flex: 1, minHeight: 20 }} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: FOOTER, background: WINE, color: "#FFFFFF", fontSize: 24 }}>
        <div style={{ display: "flex", fontWeight: 700, fontSize: 28 }}>MediReach</div>
        <div style={{ display: "flex", marginLeft: 16, color: "rgba(255,255,255,0.6)" }}>{ROOT_HOSTNAME}</div>
      </div>
      {/* Buttons on the header's edge, at a fixed place (the PDF links line up with them). Last, so they draw on top. */}
      <ActionDock actions={doctorCardActions(d)} dock={PHONE_DOCK} style={DOCK_STYLE(fonts)} links={links} />
    </div>
  );
}

export default function CardT7(props: CardTemplateProps) {
  return props.variant === "print" ? <PrintCard {...props} /> : <PhoneCard {...props} />;
}
