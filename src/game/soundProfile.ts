import { getPart } from './sim/parts';
import type { Build, TransmissionType } from './sim/types';

export type EngineSampleId = "inline-turbo" | "v6-full-throttle" | "v-engine-collection";

/** Levels/depths are normalized 0..1; frequencies are Hz and times seconds. */
export interface SoundProfile {
  engineSample: EngineSampleId;
  idleRpm: number;
  sampleBaseRpm: number;
  sampleLevel: number;
  firingFrequencyFactor: number;
  engineScale: number;
  intakeLevel: number;
  intakeHz: number;
  lopeDepth: number;
  brightness: number;
  exhaustLevel: number;
  rasp: number;
  crackle: number;
  turbo: boolean;
  whistleHz: number;
  whistleLevel: number;
  flutter: number;
  bovHz: number;
  bovDurationS: number;
  bovLevel: number;
  turboMuffling: number;
  pipeWhoosh: number;
  injectorTick: number;
  popSharpness: number;
  attack: number;
  pistonSlap: number;
  fanLevel: number;
  fanHz: number;
  limiterHardness: number;
  transmission: TransmissionType;
  gearWhine: number;
  gearPitchFactor: number;
  shiftTimeS: number;
  shiftRetained: number;
  clutchClack: number;
  diffChatter: number;
  windNoise: number;
  tyreRoar: number;
}

const unit = (n: number) => Math.max(0, Math.min(1, n));

export function soundProfile(build: Build): SoundProfile {
  const engine = getPart('engine', build.engine);
  const intake = getPart('intake', build.intake);
  const cam = getPart('camshaft', build.camshaft);
  const turbo = getPart('turbo', build.turbo);
  const ic = getPart('intercooler', build.intercooler);
  const inj = getPart('injectors', build.injectors);
  const fuel = getPart('fuel', build.fuel);
  const exh = getPart('exhaust', build.exhaust);
  const pistons = getPart('internals', build.internals);
  const cooling = getPart('cooling', build.cooling);
  const ecu = getPart('ecu', build.ecu);
  const box = getPart('gearbox', build.gearbox);
  const clutch = getPart('clutch', build.clutch);
  const diff = getPart('differential', build.differential);
  const drive = getPart('drivetrain', build.drivetrain);
  const aero = getPart('aero', build.aero);
  const wing = getPart('wing', build.wing);
  const body = getPart('body', build.body);

  const forced = turbo.maximumFlow > 0;
  const flow = turbo.maximumFlow;
  const inertia = turbo.inertia;
  const boostCap = turbo.maximumBoost;

  const engineSample: EngineSampleId =
    engine.cylinders >= 8
      ? "v-engine-collection"
      : engine.cylinders === 6
        ? "v6-full-throttle"
        : "inline-turbo";

  const sampleLevel = unit(
    0.42 +
      engine.displacementL * 0.055 +
      (engine.cylinders >= 8 ? 0.12 : engine.cylinders === 6 ? 0.06 : 0) +
      (forced ? 0.08 : 0),
  );

  // Accurate base RPM for the recorded sample so playbackRate matches the tach tightly
  const sampleBaseRpm =
    engine.cylinders >= 8 ? 5800 : engine.cylinders === 6 ? 6400 : 5600;

  // Turbo character — small turbos a little brighter, big ones deeper.
  // Kept in a real compressor range (about 1.4–3.2 kHz), not a dog whistle.
  const whistleHz = forced
    ? 1500 + (0.45 - flow) * 2800 - inertia * 220
    : 0;
  const whistleLevel = forced
    ? unit(0.16 + boostCap * 0.12 + flow * 0.22)
    : 0;
  const flutter = forced ? unit(0.08 + inertia * 0.35) : 0;
  const bovHz = forced ? 1400 + (0.45 - flow) * 1600 : 0;
  const bovDurationS = forced ? 0.09 + inertia * 0.16 + flow * 0.08 : 0;
  const bovLevel = forced ? unit(0.35 + flow * 1.4 + inertia * 0.25) : 0;
  const turboMuffling = forced ? unit(0.12 + inertia * 0.22 + flow * 0.15) : 0;
  const pipeWhoosh = unit(
    (forced ? 0.25 + flow * 0.9 : 0) +
      ic.effectiveness * 0.12 +
      ic.pressureDrop * 0.8,
  );

  // Exhaust character
  const exhaustLevel = unit(0.32 + exh.flowCapacity * 1.15 + (forced ? 0.08 : 0));
  const rasp = unit(exh.flowCapacity * 1.45 + exh.spoolAssist * 2.8);
  const crackle = unit(exh.spoolAssist * 7.5 + (exh.flowCapacity > 0.4 ? 0.25 : 0));

  // Cams
  const lopeDepth = unit(
    0.02 +
      (cam.durationDeg - 228) / 55 +
      (cam.peakRpm - 4800) / 14000,
  );
  const brightness = unit(0.18 + (cam.peakRpm - 4000) / 4200 + exh.flowCapacity * 0.25);

  // Internals — big mechanical changes are clearly audible
  const attack = unit((pistons.compression - 7.5) / 4.5 + (pistons.bmepLimit > 30 ? 0.15 : 0));
  const pistonSlap = unit(pistons.frictionBar * 18 + (pistons.bmepLimit > 32 ? 0.2 : 0));

  // Fuel: deliberately almost silent (realistic)
  const popSharpness = unit(
    0.42 +
      (fuel.octane - 95) * 0.012 -
      (14.7 - fuel.stoichAfr) * 0.04,
  );

  return {
    engineSample,
    idleRpm: engine.idleRpm,
    sampleBaseRpm,
    sampleLevel,
    firingFrequencyFactor: engine.cylinders / 4,
    engineScale: unit(engine.displacementL / 3.8),
    intakeLevel: unit(intake.flowCapacity * 1.9),
    intakeHz: 140 + intake.flowCapacity * 420,
    lopeDepth,
    brightness,
    exhaustLevel,
    rasp,
    crackle,
    turbo: forced,
    whistleHz: Math.max(900, whistleHz),
    whistleLevel,
    flutter,
    bovHz: Math.max(700, bovHz),
    bovDurationS,
    bovLevel,
    turboMuffling,
    pipeWhoosh,
    injectorTick: unit((inj.flowCc - 280) / 1400),
    popSharpness,
    attack,
    pistonSlap,
    fanLevel: unit(cooling.capacityKw / 1600),
    fanHz: 170 + cooling.capacityKw * 0.65,
    limiterHardness: unit(0.18 + ecu.timingRange * 0.16),
    transmission: box.transmission,
    gearWhine: unit(
      (box.transmission === 'sequential' ? 0.72 : 0.03) +
        (1 - drive.efficiency) * 0.8 +
        (drive.layout === 'awd' ? 0.14 : 0) +
        diff.lockFactor * 0.07,
    ),
    gearPitchFactor:
      (box.transmission === 'sequential' ? 1.35 : 1.05) +
      diff.finalDrive * 0.035 +
      drive.frontTorqueShare * 0.07,
    shiftTimeS: box.shiftTimeS,
    shiftRetained: box.torqueDuringShift,
    clutchClack: unit(clutch.capacityNm / 1100 + (9 - clutch.weightKg) * 0.07),
    diffChatter: unit(diff.lockFactor * 0.85),
    windNoise: unit(
      0.08 +
        (aero.dragAreaDelta + wing.dragAreaDelta + body.dragAreaDelta) * 3.8 +
        (aero.downforceArea + wing.downforceArea + body.downforceArea) * 0.28,
    ),
    tyreRoar: unit(0.09 + body.gripBonus * 2.4 + body.rollingDelta * 90),
  };
}

export function describeSound(p: SoundProfile): string[] {
  const out: string[] = [];
  out.push(p.lopeDepth > 0.25 ? "Lumpy cam idle" : p.lopeDepth > 0.12 ? "Mild cam lope" : "Smooth idle");
  if (p.lopeDepth > 0.25) out.push("It shakes a little when sitting still");
  else if (p.lopeDepth > 0.12) out.push("A small shake at idle");
  out.push(p.rasp > 0.55 ? "Loud raspy exhaust" : p.rasp > 0.3 ? "Sport exhaust note" : "Muted exhaust");
  if (p.intakeLevel > 0.38) out.push("Strong induction roar");
  if (p.turbo) {
    if (p.whistleHz > 2600) out.push("Bright turbo whistle");
    else if (p.whistleHz > 1900) out.push("Mid turbo whoosh");
    else out.push("Deep large-turbo whoosh");
    if (p.bovLevel > 0.5) out.push("Prominent blow-off valve");
  }
  if (p.pistonSlap > 0.18) out.push("Forged bottom-end tick");
  if (p.gearWhine > 0.55) out.push("Straight-cut gear whine", "The race gears sing");
  else if (p.gearWhine > 0.2) out.push("Transmission whine", "You can hear the gears");
  if (p.limiterHardness > 0.65) out.push('Hard-cut limiter');
  if (p.transmission === 'dct') out.push('Dual-clutch shift character');
  if (p.transmission === 'automatic') out.push('Torque-converter shifts');
  return out;
}
