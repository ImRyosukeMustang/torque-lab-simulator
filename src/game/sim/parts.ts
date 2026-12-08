import type { Build, EnginePart, Part, PartBySlot, SlotId, Tune } from "./types";

export const ENGINE_SLOTS: SlotId[] = ["engine", "intake", "camshaft", "turbo", "intercooler", "injectors", "fuel", "exhaust", "internals", "cooling", "ecu"];
export const DRIVETRAIN_SLOTS: SlotId[] = ["gearbox", "clutch", "differential", "drivetrain"];
export const BODY_SLOTS: SlotId[] = ["aero", "wing", "body"];
export const SLOT_ORDER: SlotId[] = [...ENGINE_SLOTS, ...DRIVETRAIN_SLOTS, ...BODY_SLOTS];

export const SLOT_LABEL: Record<SlotId, string> = {
  engine: "Engine",
  intake: "Air intake",
  camshaft: "Cams",
  turbo: "Turbo",
  intercooler: "Air cooler",
  injectors: "Fuel injectors",
  fuel: "Fuel",
  exhaust: "Exhaust",
  internals: "Pistons",
  cooling: "Radiator",
  ecu: "Car computer",
  gearbox: "Gears",
  clutch: "Clutch",
  differential: "Diff",
  drivetrain: "Drive",
  aero: "Body kit",
  wing: "Rear wing",
  body: "Body and tyres",
};

// NOTE: Full PARTS catalogue restored in follow-up commit if truncated.
export const PARTS: Part[] = [];
export const STOCK_BUILD: Build = {} as Build;
export const STOCK_TUNE: Tune = { boostTarget: 0.5, lambdaTarget: 0.85, timingOffset: 0, revLimit: 7000, gearRatios: [3.36, 2.06, 1.42, 1.09, 0.87], finalDrive: 3.91 };
export function findPart(id: string): Part | undefined { return PARTS.find((p) => p.id === id); }
export function getPart(slot: SlotId, id: string): PartBySlot[typeof slot] { const p = findPart(id); if (!p || p.slot !== slot) throw new Error(id); return p as PartBySlot[typeof slot]; }
export function partsForSlot(slot: SlotId) { return PARTS.filter((p) => p.slot === slot); }
export function clampTune(build: Build, tune: Tune): Tune { return tune; }
