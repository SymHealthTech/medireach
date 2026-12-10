import { TemplateSlot } from "@/models/TemplateSlot";
import type { SiteTemplateType, TemplateKey } from "@/lib/constants";

/**
 * Bring an existing database's design slots in line with the designs that
 * are built (`seedMasters` only sets names and status on insert).
 *
 *  - Renames a slot only while it still has its OLD default name, so a name
 *    typed in Dashboard → Design templates is never overwritten.
 *  - Marks built designs "ready"; never moves a slot back to coming soon.
 *  - Adds a built design's slot when the database doesn't have it yet (the
 *    extra clinic slots t6… came after the first seed).
 *  - Removes the retired visiting card slots (the card follows the website
 *    design, so there is nothing to choose for it).
 *
 * Safe to run again. `npm run sync:templates`.
 */
const BUILT: { type: SiteTemplateType; key: TemplateKey; name: string; oldNames: string[] }[] = [
  { type: "portfolio", key: "classic", name: "Serene Care", oldNames: ["Classic"] },
  { type: "portfolio", key: "t2", name: "Clinic Modern", oldNames: [] },
  { type: "portfolio", key: "t3", name: "Modern Edge", oldNames: ["Minimal Mono"] },
  { type: "portfolio", key: "t4", name: "Warm Heritage", oldNames: [] },
  { type: "portfolio", key: "t5", name: "Specialist Pro", oldNames: [] },
  { type: "portfolio", key: "t6", name: "Lumen", oldNames: [] },
  { type: "portfolio", key: "t7", name: "Blush", oldNames: [] },
  { type: "portfolio", key: "t8", name: "Terra", oldNames: [] },
  { type: "portfolio", key: "t9", name: "Zest", oldNames: [] },
  { type: "portfolio", key: "t10", name: "Coral", oldNames: [] },
  { type: "portfolio", key: "t11", name: "Mint", oldNames: [] },
  { type: "portfolio", key: "t12", name: "Neem", oldNames: [] },
  { type: "portfolio", key: "t13", name: "Chandan", oldNames: [] },
  { type: "portfolio", key: "t14", name: "Tamra", oldNames: [] },
  { type: "portfolio", key: "t15", name: "Cobalt", oldNames: [] },
  { type: "portfolio", key: "t16", name: "Iris", oldNames: [] },
  { type: "portfolio", key: "t17", name: "Sepia", oldNames: [] },
  { type: "clinic", key: "t2", name: "Bright Care", oldNames: ["Bold Photo"] },
  { type: "clinic", key: "t3", name: "Fresh Wellness", oldNames: ["Calm Minimal"] },
  { type: "clinic", key: "t4", name: "Emerald Care", oldNames: ["Heritage"] },
  { type: "clinic", key: "t5", name: "Radiance", oldNames: ["Multi-doctor Grid"] },
  { type: "clinic", key: "t6", name: "Velvet", oldNames: [] },
  { type: "clinic", key: "t7", name: "Aura", oldNames: [] },
  { type: "clinic", key: "t8", name: "Pearl", oldNames: [] },
  { type: "clinic", key: "t9", name: "Frost", oldNames: [] },
  { type: "clinic", key: "t10", name: "Sorbet", oldNames: [] },
  { type: "clinic", key: "t11", name: "Arnica", oldNames: [] },
  { type: "clinic", key: "t12", name: "Pulsatilla", oldNames: [] },
  { type: "clinic", key: "t13", name: "Calendula", oldNames: [] },
  { type: "clinic", key: "t14", name: "Tulsi", oldNames: [] },
  { type: "clinic", key: "t15", name: "Kesar", oldNames: [] },
  { type: "clinic", key: "t16", name: "Kamal", oldNames: [] },
  { type: "hospital", key: "t2", name: "Prime Care", oldNames: ["Hospital Design 2"] },
  { type: "hospital", key: "t3", name: "Grace Care", oldNames: ["Hospital Design 3"] },
  { type: "hospital", key: "t4", name: "Serene Care", oldNames: ["Hospital Design 4"] },
];

export interface SlotChange {
  slot: string;
  renamed?: { from: string; to: string };
  madeReady?: boolean;
  added?: boolean;
  removed?: boolean;
}

export async function syncTemplateSlots(): Promise<SlotChange[]> {
  const changes: SlotChange[] = [];
  // Retired card slots: the raw collection, since "card" is no longer a valid slot type in the model.
  const cards = await TemplateSlot.collection.find({ type: "card" }, { projection: { key: 1 } }).toArray();
  if (cards.length) {
    await TemplateSlot.collection.deleteMany({ type: "card" });
    for (const c of cards) changes.push({ slot: `card/${String(c.key)}`, removed: true });
  }
  for (const b of BUILT) {
    const slot = await TemplateSlot.findOne({ type: b.type, key: b.key });
    if (!slot) {
      // Masters not seeded at all: seedMasters inserts every slot. Seeded before this slot existed: add it.
      if (await TemplateSlot.exists({ type: b.type, key: "classic" })) {
        await TemplateSlot.create({ type: b.type, key: b.key, name: b.name, status: "ready", isDefault: false });
        changes.push({ slot: `${b.type}/${b.key}`, added: true, madeReady: true });
      }
      continue;
    }
    const change: SlotChange = { slot: `${b.type}/${b.key}` };
    if (b.oldNames.includes(slot.name)) {
      change.renamed = { from: slot.name, to: b.name };
      slot.name = b.name;
    }
    if (slot.status !== "ready") {
      slot.status = "ready";
      change.madeReady = true;
    }
    if (change.renamed || change.madeReady) {
      await slot.save();
      changes.push(change);
    }
  }
  return changes;
}
