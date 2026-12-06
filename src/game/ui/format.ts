import type { BodyPart, Part } from "../sim/types";

export const fmtCredits = (n: number) => `${Math.round(n).toLocaleString("en-US")} cr`;
const BODY_SHAPE_LABEL: Record<BodyPart["shape"], string> = {
  coupe: "Coupe",
  sedan: "Sport saloon",
  hatchback: "Hatchback",
  "light-coupe": "Lightweight coupe",
  "four-door-coupe": "Four-door GT coupe",
  "executive-sedan": "Executive sedan",
  "rotary-fastback": "Rotary fastback",
  roadster: "Hardtop roadster",
};

/** Engineering specs shown for a part (no predicted horsepower: the dyno reveals that). */
export function partSpecs(p: Part, engineCylinders = 4): [string, string][] {
  switch (p.slot) {
    case "engine":
      return [
        ["Layout", p.layout],
        ["Size", `${p.displacementL.toFixed(1)} L`],
        ["Cylinders", `${p.cylinders}`],
        ["Piston size", `${p.boreMm} × ${p.strokeMm} mm`],
        ["Idle", `${p.idleRpm} rpm`],
        ["Weight change", p.massDeltaKg ? `${p.massDeltaKg > 0 ? "+" : ""}${p.massDeltaKg} kg` : "Same as stock"],
      ];
    case "intake":
      return [["How much air", `${Math.round(p.flowCapacity * 1000)} g/s`]];
    case "camshaft":
      return [
        ["How long valves stay open", `${p.durationDeg}°`],
        ["How far valves open", `${p.liftMm} mm`],
        ["Best breathing", `${Math.round(p.peakVE * 100)}% @ ${p.peakRpm}`],
        ["Safe revs", `${p.valvetrainLimit} rpm`],
      ];
    case "turbo":
      if (p.maximumFlow === 0) return [["Boost", "None"]];
      return [
        ["How well it squeezes air", `${Math.round(p.compressorEfficiency * 100)}%`],
        ["How well it uses exhaust", `${Math.round(p.turbineEfficiency * 100)}%`],
        ["Most air", `${Math.round(p.maximumFlow * 1000)} g/s`],
        ["How slow it wakes up", p.inertia.toFixed(1)],
        ["Most boost", `${p.maximumBoost} bar`],
        ["Sweet spot", `${Math.round(p.islandFlow * p.maximumFlow * 1000)} g/s @ ${p.islandPr}× pressure`],
      ];
    case "intercooler":
      if (p.effectiveness === 0) return [["Cooling", "None"]];
      return [
        ["How well it cools", `${Math.round(p.effectiveness * 100)}% at a medium flow`],
        ["Boost it steals", `${p.pressureDrop} bar at a medium flow`],
        ["Cooled by", p.sinkOffsetK > 0 ? `Water (+${p.sinkOffsetK} °C)` : "Outside air"],
      ];
    case "injectors":
      return [
        ["Flow", `${p.flowCc} cc/min`],
        ["Total", `${(p.flowCc * engineCylinders * 0.745 / 60).toFixed(1)} g/s (${engineCylinders} cylinders)`],
      ];
    case "fuel":
      return [
        ["Fuel strength", `${p.octane}`],
        ["Fuel vs air", `${p.stoichAfr}:1`],
        ["Energy", `${p.lhvMjKg} MJ/kg`],
        ["How much it cools", `${p.latentHeatKjKg} kJ/kg`],
      ];
    case "internals":
      return [
        ["Squeeze", `${p.compression}:1`],
        ["How hard it can be pushed", `${p.bmepLimit} bar`],
      ];
    case "cooling":
      return [
        ["Heat it can dump", `${p.capacityKw} kW`],
        ["Extra under-bonnet heat", `+${p.heatSoakK} °C`],
      ];
    case "exhaust":
      return [
        ["How much gas", `${Math.round(p.flowCapacity * 1000)} g/s`],
        ["Turbo help", p.spoolAssist ? `+${Math.round(p.spoolAssist * 100)}%` : "None"],
      ];
    case "ecu":
      return [
        ["Boost", `≤ ${p.maxBoostTarget} bar`],
        ["Spark", p.timingRange ? `±${p.timingRange}°` : "Locked"],
        ["Fuel mix", p.lambdaRange[0] === p.lambdaRange[1] ? `Locked at ${p.lambdaRange[0].toFixed(2)}` : `${p.lambdaRange[0].toFixed(2)}–${p.lambdaRange[1].toFixed(2)}`],
        ["Rev limit", p.revLimitRange[0] === p.revLimitRange[1] ? `${p.revLimitRange[0]}` : `${p.revLimitRange[0]}–${p.revLimitRange[1]}`],
      ];
    case "gearbox":
      return [
        ["Type", { manual: "Manual", sequential: "Sequential", dct: "Dual-clutch", automatic: "Automatic" }[p.transmission]],
        ["Gears", `${p.ratios.length}${p.adjustable ? " · adjustable" : ""}`],
        ["Ratios", p.ratios.join(" / ")],
        ["Efficiency", `${Math.round(p.efficiency * 1000) / 10}%`],
        ["Most twist", `${p.maxTorqueNm} Nm`],
        ["Shift time", `${Math.round(p.shiftTimeS * 1000)} ms`],
        ["Weight", `${p.weightKg} kg`],
      ];
    case "clutch":
      return [
        ["Capacity", `${p.capacityNm} Nm`],
        ["Launch", `${p.launchRpm} rpm`],
        ["Weight", `${p.weightKg} kg`],
      ];
    case "differential":
      return [
        ["Type", { open: "Open", "clutch-lsd": "Clutch-pack LSD", "helical-lsd": "Helical LSD" }[p.diffType]],
        ["How hard it locks", `${Math.round(p.lockFactor * 100)}%`],
        ["Last gear", p.finalDriveRange[0] === p.finalDriveRange[1] ? `${p.finalDrive}` : `${p.finalDriveRange[0]}–${p.finalDriveRange[1]}`],
        ["Efficiency", `${Math.round(p.efficiency * 1000) / 10}%`],
      ];
    case "drivetrain":
      return [
        ["Layout", p.layout.toUpperCase()],
        ["Efficiency", `${Math.round(p.efficiency * 1000) / 10}%`],
        ["Twist to the front", `${Math.round(p.frontTorqueShare * 100)}%`],
        ["Weight", `${p.weightKg} kg`],
      ];
    case "aero":
    case "wing":
    case "body": {
      const rows: [string, string][] = [
        ["Drag area", p.dragAreaDelta === 0 ? "Factory" : `${p.dragAreaDelta > 0 ? "+" : ""}${p.dragAreaDelta.toFixed(3)} m²`],
        ["Downforce @ 200 km/h", p.downforceArea > 0 ? `${Math.round(0.5 * 1.2 * (200 / 3.6) ** 2 * p.downforceArea / 9.81)} kg` : "—"],
        ["Weight", p.massKg ? `${p.massKg > 0 ? "+" : ""}${p.massKg} kg` : "—"],
      ];
      if (p.slot === "body") {
        rows.unshift(["Shape", BODY_SHAPE_LABEL[p.shape]]);
        rows.push(["Tyre grip", p.gripBonus ? `+${Math.round((p.gripBonus / 1.05) * 100)}%` : "Factory"]);
      }
      return rows;
    }
  }
}
