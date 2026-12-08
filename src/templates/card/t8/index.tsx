import { formatPhone } from "@/lib/phone";
import { ROOT_HOSTNAME } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { clip, Icon, QrBlock, shortUrl, type ICONS } from "@/templates/card/parts";
import { DevBanner } from "@/templates/DevBanner";
import { ActionDock, BELOW_DOCK, dockOnHeader, doctorCardActions, printDock, type DockStyle } from "@/templates/card/actions";
import { CARD_SIZE, type CardTemplateProps } from "@/templates/types";

/**
 * Visiting card for doctor design "Terra" (slot t8, dermatologists):
 * charcoal, terracotta, sand and stone with sage, bold sans type and small
 * spaced capitals, and the portrait as a tall panel, as on the website.
 *
 *  - print (85 × 55 mm): the portrait fills a panel down the left edge; the
 *    name, buttons and contact rows on stone, the QR code bottom right.
 *  - phone (1080 × 1920): a sand header with the portrait panel and the
 *    name below it, left-aligned; the one-tap buttons on its edge, then
 *    contact rows and the QR panel.
 *
 * Satori-safe: inline styles, flexbox only, <img> and inline <svg>.
 */

const INK = "#1E1B18";
const CLAY = "#B4573A";
const CLAY_SOFT = "#F3DDD2";
const SAND = "#EFE5D7";
const STONE = "#F8F4EE";
const SAGE = "#6F7F62";
const TEXT = "#23201C";
const MUTED = "#6F675E";
const LINE = "#E4DACB";

const FOOTER = 96;
/** Phone header height: the same for every doctor, so the buttons on its edge are always in the same place. */
const HEADER = 880;
/** Where the buttons sit on the phone card: on the header's bottom edge, above the contact details (also used for the PDF links). */
export const PHONE_DOCK = dockOnHeader(HEADER, 80);
/** Where the buttons sit on the print card: the band between the name and the contact rows, right of the portrait. */
export const PRINT_DOCK = printDock(378, 960, 234);
const DOCK_STYLE = (fonts: CardTemplateProps["fonts"]): DockStyle => ({
  tileBg: "#FFFFFF",
  tileText: INK,
  iconColor: CLAY,
  border: `2px solid ${LINE}`,
  radius: 18,
  shadow: "0 16px 32px -22px rgba(30,27,24,0.5)",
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

/** The portrait, or the initials on charcoal. */
function Photo({ url, name, width, height, radius, fonts }: { url?: string; name: string; width: number; height: number; radius: string | number; fonts: CardTemplateProps["fonts"] }) {
  return (
    <div style={{ display: "flex", width, height, borderRadius: radius, overflow: "hidden", background: url ? SAND : INK, alignItems: "center", justifyContent: "center" }}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- also rendered by Satori
        <img src={url} alt="" width={width} height={height} style={{ width, height, objectFit: "cover", objectPosition: "top" }} />
      ) : (
        <div style={{ display: "flex", fontFamily: fonts.body, fontWeight: 700, fontSize: Math.round(width * 0.36), letterSpacing: -4, color: CLAY_SOFT }}>{initials(name)}</div>
      )}
    </div>
  );
}

/** Small spaced capitals after a short terracotta rule. */
function Label({ text, size, color = CLAY, rule = 28 }: { text: string; size: number; color?: string; rule?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <div style={{ display: "flex", width: rule, height: 2, background: color, marginRight: Math.round(size * 0.7) }} />
      <div style={{ display: "flex", fontSize: size, fontWeight: 700, letterSpacing: Math.round(size * 0.24), color }}>{text.toUpperCase()}</div>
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
    <div style={{ display: "flex", alignItems: "center", marginTop: 10 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: 34, background: strong ? CLAY : SAND, marginRight: 14 }}>
        <Icon name={icon} size={17} color={strong ? "#FFFFFF" : CLAY} />
      </div>
      <div style={{ display: "flex", fontSize: strong ? 25 : 18, fontWeight: strong ? 700 : 400, color: strong ? INK : TEXT }}>{children}</div>
    </div>
  );
}

function PrintCard({ doctor: d, qr, fonts, photoUrl, devBanner, links }: CardTemplateProps) {
  const { width, height } = CARD_SIZE.print;
  const clinic = d.clinics[0];
  const reg = [d.registration.council, d.registration.number].filter(Boolean).join(" · ");
  const spec = specialtyLine(d);
  return (
    <div style={{ width, height, display: "flex", background: STONE, color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}
      {/* The portrait panel down the left edge */}
      <div style={{ display: "flex", position: "absolute", left: 0, top: 0 }}>
        <Photo url={photoUrl} name={d.fullName} width={330} height={height} radius="0 0 64px 0" fonts={fonts} />
      </div>
      <div style={{ display: "flex", position: "absolute", left: 22, bottom: 22, padding: "8px 14px", borderRadius: 30, background: "rgba(255,255,255,0.92)" }}>
        <div style={{ display: "flex", fontSize: 13, fontWeight: 700, letterSpacing: 3, color: INK }}>SKIN · HAIR · NAILS</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 378, top: 46, width: 580 }}>
        {spec && <Label text={clip(spec, 30)} size={16} />}
        <div style={{ display: "flex", fontWeight: 700, fontSize: nameSize(d.fullName, 50), letterSpacing: -2, color: INK, lineHeight: 1.05, marginTop: 14 }}>{d.fullName}</div>
        {d.degreesLine && <div style={{ display: "flex", fontSize: 18, color: MUTED, marginTop: 10 }}>{clip(d.degreesLine, 50)}</div>}
      </div>

      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 378, top: 318, width: 430 }}>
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
        <div style={{ display: "flex", padding: 8, background: "#FFFFFF", borderRadius: 16, border: `2px solid ${LINE}` }}>
          <QrBlock qr={qr} px={124} radius={8} color={INK} />
        </div>
        <div style={{ display: "flex", fontSize: 12, fontWeight: 700, color: CLAY, marginTop: 9, letterSpacing: 3 }}>SCAN TO BOOK</div>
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
          borderRadius: 76,
          background: icon === "phone" ? CLAY : SAND,
          marginRight: 28,
        }}
      >
        <Icon name={icon} size={34} color={icon === "phone" ? "#FFFFFF" : CLAY} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 5, color: MUTED }}>{label.toUpperCase()}</div>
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
  const spec = specialtyLine(d);
  return (
    <div style={{ width, height, display: "flex", flexDirection: "column", background: STONE, color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}
      <div style={{ display: "flex", flexDirection: "column", height: HEADER, padding: "64px 80px 0", background: SAND, position: "relative", overflow: "hidden" }}>
        <Label text="Digital visiting card" size={22} rule={40} />
        <div style={{ display: "flex", alignItems: "flex-end", marginTop: 40 }}>
          <Photo url={photoUrl} name={d.fullName} width={340} height={400} radius="28px 120px 28px 28px" fonts={fonts} />
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 44, paddingBottom: 6, flex: 1 }}>
            <div style={{ display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 5, color: SAGE }}>SKIN</div>
            <div style={{ display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 5, color: SAGE, marginTop: 10 }}>HAIR</div>
            <div style={{ display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 5, color: SAGE, marginTop: 10 }}>NAILS</div>
            <div style={{ display: "flex", width: 60, height: 3, background: CLAY, marginTop: 26 }} />
          </div>
        </div>
        <div style={{ display: "flex", fontWeight: 700, fontSize: nameSize(d.fullName, 82), letterSpacing: -3, lineHeight: 1.02, color: INK, marginTop: 40 }}>{d.fullName}</div>
        {spec && <div style={{ display: "flex", fontSize: 30, fontWeight: 700, letterSpacing: 6, color: CLAY, marginTop: 16 }}>{spec.toUpperCase()}</div>}
        {d.degreesLine && <div style={{ display: "flex", fontSize: 27, color: TEXT, marginTop: 14 }}>{clip(d.degreesLine, 58)}</div>}
        {reg && <div style={{ display: "flex", fontSize: 22, color: MUTED, marginTop: 6 }}>Reg. {clip(reg, 60)}</div>}
      </div>

      {/* Contact rows, under the buttons with clear space */}
      <div style={{ display: "flex", flexDirection: "column", padding: "0 80px", marginTop: BELOW_DOCK - 18 }}>
        {rows.map((r, i) => (
          <PhoneRow key={`${r.label}-${i}`} icon={r.icon} label={r.label} value={r.value} last={i === rows.length - 1} />
        ))}
      </div>

      <div style={{ display: "flex", flex: 1, minHeight: 20 }} />
      <div style={{ display: "flex", alignItems: "center", margin: "0 80px", padding: 28, background: "#FFFFFF", borderRadius: 28, border: `2px solid ${LINE}`, borderLeft: `10px solid ${CLAY}` }}>
        <div style={{ display: "flex", padding: 8, background: "#FFFFFF", borderRadius: 18, border: `2px solid ${LINE}` }}>
          <QrBlock qr={qr} px={170} radius={10} color={INK} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 36, flex: 1 }}>
          <div style={{ display: "flex", fontWeight: 700, fontSize: 42, letterSpacing: -1, lineHeight: 1.08, color: INK }}>Scan to visit my website</div>
          <div style={{ display: "flex", fontSize: 26, color: MUTED, marginTop: 10, lineHeight: 1.35 }}>Timings, directions and appointment requests.</div>
          <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: CLAY, marginTop: 12 }}>{clip(shortUrl(qr.url), 34)}</div>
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

export default function CardT8(props: CardTemplateProps) {
  return props.variant === "print" ? <PrintCard {...props} /> : <PhoneCard {...props} />;
}
