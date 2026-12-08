import { formatPhone } from "@/lib/phone";
import { ROOT_HOSTNAME } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { clip, Icon, QrBlock, shortUrl, type ICONS } from "@/templates/card/parts";
import { DevBanner } from "@/templates/DevBanner";
import { ActionDock, BELOW_DOCK, dockOnHeader, doctorCardActions, printDock, type DockStyle } from "@/templates/card/actions";
import { CARD_SIZE, type CardTemplateProps } from "@/templates/types";

/**
 * Visiting card for doctor design "Chandan" (slot t13, Ayurveda doctors):
 * sandalwood cream, deep olive, turmeric and clay, a serif name and the
 * portrait in a turmeric-ringed circle, as on the website.
 *
 *  - print (85 × 55 mm): the circle portrait beside the name on cream, the
 *    buttons and contact rows under them, and the QR code in a white tile on
 *    a turmeric panel at the right.
 *  - phone (1080 × 1920): a deep olive header with the circle portrait and
 *    the name, centred; the one-tap buttons on its edge, then contact rows,
 *    a turmeric QR panel and the footer.
 *
 * Satori-safe: inline styles, flexbox only, <img> and inline <svg>.
 */

const INK = "#232B17";
const INK_2 = "#2F3A20";
const GOLD = "#E2A82B";
const GOLD_2 = "#F0C766";
const GOLD_INK = "#A94C27";
const SAGE_SOFT = "#E7ECD8";
const MOSS = "#44602A";
const IVORY = "#F5EDDF";
const TEXT = "#2A2418";
const MUTED = "#6B6253";
const LINE = "#E5D9C3";
const TURMERIC_SOFT = "#F8E8C2";

const FOOTER = 96;
/** Phone header height: the same for every doctor, so the buttons on its edge are always in the same place. */
const HEADER = 900;
/** Where the buttons sit on the phone card: on the olive header's bottom edge (also used for the PDF links). */
export const PHONE_DOCK = dockOnHeader(HEADER, 80);
/** Where the buttons sit on the print card: the band under the portrait and name, across the card. */
export const PRINT_DOCK = printDock(52, 952, 214);
const DOCK_STYLE = (fonts: CardTemplateProps["fonts"]): DockStyle => ({
  tileBg: "#FFFFFF",
  tileText: INK,
  iconColor: MOSS,
  border: `2px solid ${LINE}`,
  radius: 22,
  shadow: "0 16px 32px -22px rgba(60,45,20,0.5)",
  font: fonts.body,
});

/** A sprig of three leaves, as on the website. */
function Leaf({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d="M6 21c2.5-5 5.5-10 12-15" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <path d="M10.2 13.6C7 13.8 4.6 12.3 3.8 9.4c3-.6 5.6.6 6.4 4.2z" fill={color} fillOpacity={0.3} stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M13.8 9.6c-.6-3.1.6-5.8 3.4-7 1 2.9 0 5.7-3.4 7z" fill={color} fillOpacity={0.3} stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M13.6 12.2c2.8-1.4 5.7-.8 7.3 1.7-2.6 1.6-5.5 1.3-7.3-1.7z" fill={color} fillOpacity={0.3} stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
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

/** The portrait in a circle with a turmeric ring. */
function Circle({ url, name, size, border, fonts }: { url?: string; name: string; size: number; border: number; fonts: CardTemplateProps["fonts"] }) {
  return (
    <div style={{ display: "flex", width: size + border * 2, height: size + border * 2, padding: border, background: GOLD, borderRadius: size + border * 2 }}>
      <div style={{ display: "flex", width: size, height: size, borderRadius: size, overflow: "hidden", background: SAGE_SOFT, alignItems: "center", justifyContent: "center" }}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- also rendered by Satori
          <img src={url} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: "cover", objectPosition: "top" }} />
        ) : (
          <div style={{ display: "flex", fontFamily: fonts.body, fontWeight: 700, fontSize: Math.round(size * 0.32), color: INK }}>{initials(name)}</div>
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

/** "Ayurvedic Doctor · Women's health": the specialties. */
function specialtyLine(d: CardTemplateProps["doctor"]): string {
  return [d.primarySpecialty?.name, ...d.secondarySpecialties.map((s) => s.name)].filter(Boolean).slice(0, 2).join(" · ") || "Ayurveda physician";
}

// Print: 1004 × 650

function Row({ icon, children, strong }: { icon: keyof typeof ICONS; children: React.ReactNode; strong?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginTop: 10 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: 34, background: strong ? INK : SAGE_SOFT, marginRight: 14 }}>
        <Icon name={icon} size={17} color={strong ? GOLD_2 : INK} />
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
    <div style={{ width, height, display: "flex", background: IVORY, color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}

      <div style={{ display: "flex", alignItems: "center", position: "absolute", left: 52, top: 40, width: 600 }}>
        <Circle url={photoUrl} name={d.fullName} size={134} border={6} fonts={fonts} />
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 26, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", alignSelf: "flex-start", padding: "5px 12px 5px 5px", borderRadius: 30, background: SAGE_SOFT }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 24, height: 24, borderRadius: 24, background: INK }}>
              <Leaf size={14} color={GOLD_2} />
            </div>
            <div style={{ display: "flex", fontSize: 12, fontWeight: 700, letterSpacing: 2.2, color: MOSS, marginLeft: 9 }}>{clip(specialtyLine(d), 30).toUpperCase()}</div>
          </div>
          <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: nameSize(d.fullName, 44), letterSpacing: -0.8, color: INK, lineHeight: 1.05, marginTop: 12 }}>{d.fullName}</div>
          {d.degreesLine && <div style={{ display: "flex", fontSize: 17, fontWeight: 600, color: GOLD_INK, marginTop: 8 }}>{clip(d.degreesLine, 44)}</div>}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 52, top: 300, width: 560 }}>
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

      {/* The turmeric panel: the QR code */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "absolute", right: 36, top: 300, width: 300, height: 314, background: GOLD, borderRadius: 36 }}>
        <div style={{ display: "flex", padding: 10, background: "#FFFFFF", borderRadius: 20 }}>
          <QrBlock qr={qr} px={150} radius={10} color={INK} />
        </div>
        <div style={{ display: "flex", fontSize: 13, fontWeight: 700, color: "#FFFFFF", marginTop: 14, letterSpacing: 3, padding: "5px 14px", borderRadius: 20, background: INK }}>SCAN TO BOOK</div>
      </div>
      <div style={{ display: "flex", position: "absolute", right: 60, top: 44 }}>
        <Leaf size={150} color="rgba(68,96,42,0.14)" />
      </div>
      <div style={{ display: "flex", position: "absolute", left: 0, right: 0, bottom: 0, height: 12, background: INK }} />
      {/* Buttons, at a fixed place in the free band (the print PDF puts links on them). */}
      <ActionDock actions={doctorCardActions(d)} dock={PRINT_DOCK} style={DOCK_STYLE(fonts)} links={links} small />
    </div>
  );
}

// Phone: 1080 × 1920

function PhoneRow({ icon, label, value, last }: { icon: keyof typeof ICONS; label: string; value: string; last?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", padding: "18px 0", borderBottom: last ? "none" : `2px solid ${LINE}` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 76, height: 76, borderRadius: 76, background: icon === "phone" ? INK : SAGE_SOFT, marginRight: 28 }}>
        <Icon name={icon} size={34} color={icon === "phone" ? GOLD_2 : INK} />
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
    <div style={{ width, height, display: "flex", flexDirection: "column", background: IVORY, color: TEXT, fontFamily: fonts.body, position: "relative" }}>
      {devBanner && <DevBanner name={devBanner} />}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", height: HEADER, padding: "48px 80px 0", backgroundImage: `linear-gradient(180deg, ${INK} 0%, ${INK_2} 100%)`, borderRadius: "0 0 64px 64px", position: "relative", overflow: "hidden" }}>
        {/* Two faint turmeric rings behind the circle */}
        <div style={{ display: "flex", position: "absolute", left: -180, top: 140, width: 520, height: 520, borderRadius: 520, border: "2px solid rgba(226,168,43,0.28)" }} />
        <div style={{ display: "flex", position: "absolute", right: -200, top: -120, width: 560, height: 560, borderRadius: 560, border: "2px solid rgba(226,168,43,0.18)" }} />
        <div style={{ display: "flex", alignItems: "center", alignSelf: "stretch", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 60, height: 60, borderRadius: 60, background: "rgba(255,255,255,0.1)", border: `2px solid ${GOLD}` }}>
              <Leaf size={30} color={GOLD_2} />
            </div>
            <div style={{ display: "flex", fontSize: 23, fontWeight: 700, letterSpacing: 5, color: GOLD_2, marginLeft: 20 }}>DIGITAL VISITING CARD</div>
          </div>
        </div>
        <div style={{ display: "flex", position: "relative", marginTop: 30 }}>
          <Circle url={photoUrl} name={d.fullName} size={360} border={14} fonts={fonts} />
          <div style={{ display: "flex", position: "absolute", left: -220, right: -220, bottom: -22, justifyContent: "center" }}>
            <div style={{ display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 3, color: INK, background: GOLD_2, borderRadius: 40, padding: "10px 24px" }}>{clip(specialtyLine(d), 28).toUpperCase()}</div>
          </div>
        </div>
        <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: nameSize(d.fullName, 78), letterSpacing: -1.5, lineHeight: 1.02, color: "#FFFFFF", marginTop: 46 }}>{d.fullName}</div>
        {d.degreesLine && <div style={{ display: "flex", fontSize: 26, color: GOLD_2, marginTop: 12 }}>{clip(d.degreesLine, 58)}</div>}
        {reg && <div style={{ display: "flex", fontSize: 21, color: "rgba(255,255,255,0.6)", marginTop: 6 }}>Reg. {clip(reg, 60)}</div>}
      </div>

      {/* Contact rows, under the buttons with clear space */}
      <div style={{ display: "flex", flexDirection: "column", padding: "0 80px", marginTop: BELOW_DOCK - 18 }}>
        {rows.map((r, i) => (
          <PhoneRow key={`${r.label}-${i}`} icon={r.icon} label={r.label} value={r.value} last={i === rows.length - 1} />
        ))}
      </div>

      <div style={{ display: "flex", flex: 1, minHeight: 20 }} />
      <div style={{ display: "flex", alignItems: "center", margin: "0 80px", padding: 28, background: TURMERIC_SOFT, border: `2px solid ${LINE}`, borderRadius: 36 }}>
        <div style={{ display: "flex", padding: 8, background: "#FFFFFF", borderRadius: 18 }}>
          <QrBlock qr={qr} px={170} radius={10} color={INK} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 36, flex: 1 }}>
          <div style={{ display: "flex", fontFamily: fonts.display, fontWeight: 600, fontSize: 40, letterSpacing: -0.5, lineHeight: 1.08, color: INK }}>Scan to visit my website</div>
          <div style={{ display: "flex", fontSize: 26, color: MUTED, marginTop: 10, lineHeight: 1.35 }}>Timings, directions and appointment requests.</div>
          <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: MOSS, marginTop: 12 }}>{clip(shortUrl(qr.url), 34)}</div>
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

export default function CardT13(props: CardTemplateProps) {
  return props.variant === "print" ? <PrintCard {...props} /> : <PhoneCard {...props} />;
}
