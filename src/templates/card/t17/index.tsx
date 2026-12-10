import { formatPhone } from "@/lib/phone";
import { ROOT_HOSTNAME } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { clip, Icon, QrBlock, shortUrl, type ICONS } from "@/templates/card/parts";
import { DevBanner } from "@/templates/DevBanner";
import { ActionDock, BELOW_DOCK, dockOnHeader, doctorCardActions, printDock, type DockStyle } from "@/templates/card/actions";
import { CARD_SIZE, type CardTemplateProps } from "@/templates/types";

/**
 * Visiting card for doctor design "Sepia" (slot t17, homoeopathic doctors):
 * a physician's casebook in sepia-ink browns on parchment, with sea teal, a
 * serif name and the portrait as a print in a light sepia frame, with a
 * double rule as on the website's running head.
 *
 *  - print (85 × 55 mm): the framed portrait beside the name on parchment,
 *    the buttons and contact rows under them, and the QR code in a white
 *    tile on an umber panel at the right; a double rule along the foot.
 *  - phone (1080 × 1920): a deep sepia header with the framed portrait and
 *    the name, centred, with a double rule along its top; the one-tap
 *    buttons on its edge, then contact rows, a pale teal QR panel and the
 *    footer.
 *
 * Satori-safe: inline styles, flexbox only, <img> and inline <svg>.
 */

const INK = "#2A1D15";
const INK_2 = "#46301F";
const GOLD = "#DCB68A";
const GOLD_2 = "#DCB68A";
const GOLD_INK = "#1B6163";
const SAGE_SOFT = "#F3EADB";
const MOSS = "#1B6163";
const IVORY = "#F9F4EA";
const TEXT = "#2B2119";
const MUTED = "#6B5C4E";
const LINE = "#E2D5C1";
const TURMERIC_SOFT = "#DCEBE6";

const FOOTER = 96;
/** Phone header height: the same for every doctor, so the buttons on its edge are always in the same place. */
const HEADER = 900;
/** Where the buttons sit on the phone card: on the sepia header's bottom edge (also used for the PDF links). */
export const PHONE_DOCK = dockOnHeader(HEADER, 80);
/** Where the buttons sit on the print card: the band under the portrait and name, across the card. */
export const PRINT_DOCK = printDock(52, 952, 214);
const DOCK_STYLE = (fonts: CardTemplateProps["fonts"]): DockStyle => ({
  tileBg: "#FFFFFF",
  tileText: INK,
  iconColor: MOSS,
  border: `2px solid ${LINE}`,
  radius: 22,
  shadow: "0 16px 32px -22px rgba(42,29,21,0.55)",
  font: fonts.body,
});

/** The pen nib, as on the website. */
function Leaf({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d="M12 2.5 6.2 9.6c-.5.6-.6 1.5-.2 2.2L12 21.5l6-9.7c.4-.7.3-1.6-.2-2.2Z" fill={color} fillOpacity={0.25} stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M12 21.5V12.8" fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
      <circle cx="12" cy="11.2" r="1.6" fill="none" stroke={color} strokeWidth={1.5} />
      <path d="M8.6 5.6h6.8" fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
    </svg>
  );
}

/** A double rule across the card, like a book's running head. */
function Rules({ color, pad = 0, thick = 2 }: { color: string; pad?: number; thick?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", padding: `0 ${pad}px` }}>
      <div style={{ display: "flex", height: thick, background: color }} />
      <div style={{ display: "flex", height: thick, background: color, marginTop: thick * 2 }} />
    </div>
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

/** The portrait as a print in a light sepia frame. */
function Circle({ url, name, size, border, fonts }: { url?: string; name: string; size: number; border: number; fonts: CardTemplateProps["fonts"] }) {
  const h = Math.round(size * 1.18);
  const r = Math.round(size * 0.035);
  return (
    <div style={{ display: "flex", width: size + border * 2, height: h + border * 2, padding: border, background: GOLD, borderRadius: r + border }}>
      <div style={{ display: "flex", width: size, height: h, borderRadius: r, overflow: "hidden", background: SAGE_SOFT, alignItems: "center", justifyContent: "center" }}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- also rendered by Satori
          <img src={url} alt="" width={size} height={h} style={{ width: size, height: h, objectFit: "cover", objectPosition: "top" }} />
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

/** "Homoeopathic Doctor · Paediatric Homoeopathy": the specialties. */
function specialtyLine(d: CardTemplateProps["doctor"]): string {
  return [d.primarySpecialty?.name, ...d.secondarySpecialties.map((s) => s.name)].filter(Boolean).slice(0, 2).join(" · ") || "Homoeopathic physician";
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

      <div style={{ display: "flex", alignItems: "center", position: "absolute", left: 52, top: 34, width: 600 }}>
        <Circle url={photoUrl} name={d.fullName} size={122} border={6} fonts={fonts} />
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

      {/* The umber panel: the QR code */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "absolute", right: 36, top: 300, width: 300, height: 300, background: INK_2, borderRadius: 30 }}>
        <div style={{ display: "flex", padding: 10, background: "#FFFFFF", borderRadius: 20 }}>
          <QrBlock qr={qr} px={150} radius={10} color={INK} />
        </div>
        <div style={{ display: "flex", fontSize: 13, fontWeight: 700, color: INK, marginTop: 14, letterSpacing: 3, padding: "5px 14px", borderRadius: 20, background: GOLD }}>SCAN TO BOOK</div>
      </div>
      <div style={{ display: "flex", position: "absolute", right: 60, top: 44 }}>
        <Leaf size={150} color="rgba(138,86,52,0.10)" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 0, right: 0, bottom: 0 }}>
        <Rules color="rgba(138,86,52,0.4)" pad={52} />
        <div style={{ display: "flex", height: 8, background: INK, marginTop: 8 }} />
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
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", height: HEADER, padding: "70px 80px 0", backgroundImage: `linear-gradient(180deg, ${INK} 0%, ${INK_2} 100%)`, borderRadius: "0 0 64px 64px", position: "relative", overflow: "hidden" }}>
        {/* A double rule along the top, and two faint rings behind the portrait */}
        <div style={{ display: "flex", position: "absolute", left: 0, right: 0, top: 22 }}>
          <Rules color="rgba(220,182,138,0.45)" pad={80} thick={3} />
        </div>
        <div style={{ display: "flex", position: "absolute", left: -180, top: 140, width: 520, height: 520, borderRadius: 520, border: "2px solid rgba(220,182,138,0.26)" }} />
        <div style={{ display: "flex", position: "absolute", right: -200, top: -120, width: 560, height: 560, borderRadius: 560, border: "2px solid rgba(140,203,196,0.2)" }} />
        <div style={{ display: "flex", alignItems: "center", alignSelf: "stretch", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 60, height: 60, borderRadius: 60, background: "rgba(255,255,255,0.1)", border: `2px solid ${GOLD}` }}>
              <Leaf size={30} color={GOLD_2} />
            </div>
            <div style={{ display: "flex", fontSize: 23, fontWeight: 700, letterSpacing: 5, color: GOLD_2, marginLeft: 20 }}>DIGITAL VISITING CARD</div>
          </div>
        </div>
        <div style={{ display: "flex", position: "relative", marginTop: 30 }}>
          <Circle url={photoUrl} name={d.fullName} size={330} border={12} fonts={fonts} />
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

export default function CardT17(props: CardTemplateProps) {
  return props.variant === "print" ? <PrintCard {...props} /> : <PhoneCard {...props} />;
}
