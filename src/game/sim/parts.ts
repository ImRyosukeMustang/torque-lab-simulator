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
  injectors: "Fuel squirters",
  fuel: "Fuel",
  exhaust: "Exhaust",
  internals: "Pistons",
  cooling: "Radiator",
  ecu: "Car computer",
  gearbox: "Gears",
  clutch: "Clutch",
  differential: "Diff",
  drivetrain: "Which wheels",
  aero: "Body kit",
  wing: "Rear wing",
  body: "Body and tyres",
};

export const SLOT_HELP: Record<SlotId, string> = {
  engine: "A bigger engine makes more push, but the car gets heavier. The clutch and gears have to be strong enough to hold it.",
  intake: "This is how the engine breathes. A small intake chokes it when you rev high, and a turbo needs lots of air.",
  camshaft: "Cams open the valves. Wild cams are weak when you are going slow and strong when you are going fast.",
  turbo: "A turbo uses exhaust puff to squeeze more air in. Big ones make more power but take longer to wake up, and the air gets hot.",
  intercooler: "Boosted air is hot. This cools it down so the engine can use more of it, and so the fuel does not pop too early.",
  injectors: "These spray the fuel. If they can't keep up, the mix gets too thin, the engine gets too hot, and parts break.",
  fuel: "Stronger fuel lets you use more boost and spark before the engine knocks. E85 is very strong and cools the air, but the squirters have to spray a lot more.",
  exhaust: "This lets used gas out. A tight exhaust slows the engine and makes a turbo wake up later.",
  internals: "These are the pistons and rods. More squeeze makes more power, but the fuel knocks sooner. Tough pistons survive a harder push.",
  cooling: "The radiator throws heat away. If the engine makes more heat than the radiator can dump, it overheats. Hot air under the bonnet also warms the air going in.",
  ecu: "This is the car's brain. A better one lets you change boost, fuel, and spark.",
  gearbox: "Gears turn engine twist into wheel speed. Short gears jump off the line. Long gears go faster. Some boxes shift quicker than others.",
  clutch: "The clutch joins the engine to the gears. If the engine twists harder than the clutch can hold, it slips and the power never reaches the tyres.",
  differential: "This shares twist between the tyres and sets the final gear. An open diff lets one tyre spin. A locking diff makes both tyres push.",
  drivetrain: "Which wheels push the car. The back gets heavier when you accelerate, so rear-drive grips better, front-drive grips worse, and all-wheel drive uses all four tyres but weighs more.",
  aero: "Splitters and skirts push the car down at speed so the tyres grip. They also catch the wind, which can make the straight a bit slower.",
  wing: "A wing pushes the back of the car down. It does little at the start and a lot at high speed. Big wings catch more wind.",
  body: "Pick the shape of the car and how wide the tyres are. Weight, wind, and grip all change how the race goes.",
};

export const PARTS: Part[] = [
  // Engine swaps
  { id: "engine-i4-20", slot: "engine", name: "AM-20 2.0L Inline-4", description: "The engine the car came with. Light, and the gears can handle it.", price: 0, layout: "Inline-4, DOHC 16v", displacementL: 2.0, cylinders: 4, boreMm: 86, strokeMm: 86, idleRpm: 850 },
  { id: "engine-i5-25", massDeltaKg: 18, slot: "engine", name: "AM-25 2.5L Inline-5", description: "A bigger five-cylinder. More pull, and a bit more weight.", price: 3500, layout: "Inline-5, DOHC 20v", displacementL: 2.5, cylinders: 5, boreMm: 83, strokeMm: 92.2, idleRpm: 850, unlockAfter: "c2" },
  { id: "engine-v6-32", massDeltaKg: 42, slot: "engine", name: "AM-32 3.2L V6", description: "A V6 with pull almost everywhere. Heavier, so the other parts need to be tougher.", price: 5200, layout: "60° V6, DOHC 24v", displacementL: 3.2, cylinders: 6, boreMm: 89, strokeMm: 86, idleRpm: 800, unlockAfter: "c3" },
  { id: "engine-v8-40", massDeltaKg: 72, slot: "engine", name: "AM-40 4.0L V8", description: "The biggest engine. The most power, but it is heavy and the gears must be strong.", price: 8500, layout: "90° V8, DOHC 32v", displacementL: 4.0, cylinders: 8, boreMm: 86, strokeMm: 86, idleRpm: 800, unlockAfter: "c5" },

  // Intake
  { id: "intake-stock", slot: "intake", name: "OEM Airbox", description: "The quiet factory air box. It does not let much air in.", price: 0, flowCapacity: 0.14 },
  { id: "intake-cai", massDeltaKg: -1, slot: "intake", name: "Cold Air Intake", description: "A cone filter that grabs cooler air from the front bumper.", price: 450, flowCapacity: 0.22 },
  { id: "intake-hf", massDeltaKg: -1.5, slot: "intake", name: "High-Flow Intake + 70mm Throttle", description: "Big pipes and a big throttle so lots of air can get in.", price: 950, flowCapacity: 0.36 },

  // Camshaft
  { id: "cam-stock", slot: "camshaft", name: "OEM Cams", description: "Gentle cams. Easy to drive, not the strongest.", price: 0, durationDeg: 228, liftMm: 9.2, peakVE: 0.95, peakRpm: 4800, spreadLow: 3400, spreadHigh: 3600, valvetrainLimit: 7200 },
  { id: "cam-street", slot: "camshaft", name: "Street Cams 256°", description: "The valves stay open longer. Stronger in the middle and at the top.", price: 1100, durationDeg: 256, liftMm: 10.4, peakVE: 0.99, peakRpm: 5400, spreadLow: 3100, spreadHigh: 3400, valvetrainLimit: 7600 },
  { id: "cam-vvt", slot: "camshaft", name: "Variable Cam Phasers 260°", description: "These cams move as the revs change, so the power stays smooth instead of only working at one speed.", price: 1900, durationDeg: 260, liftMm: 10.6, peakVE: 1.0, peakRpm: 5700, spreadLow: 3900, spreadHigh: 3500, valvetrainLimit: 7800, unlockAfter: "c2" },
  { id: "cam-race", slot: "camshaft", name: "Race Cams 272° + Springs", description: "Made for high revs, with stronger springs. Weak below 4000 rpm.", price: 2200, durationDeg: 272, liftMm: 11.5, peakVE: 1.05, peakRpm: 6300, spreadLow: 2700, spreadHigh: 3300, valvetrainLimit: 8200, unlockAfter: "c2" },

  // Turbo
  { id: "turbo-none", slot: "turbo", name: "Naturally Aspirated", description: "No turbo. The engine just breathes on its own.", price: 0, compressorEfficiency: 0, turbineEfficiency: 0, maximumFlow: 0, inertia: 0, maximumBoost: 0, islandFlow: 0, islandPr: 0 },
  { id: "turbo-t25", massDeltaKg: 13, slot: "turbo", name: "AT-25 Ball Bearing", description: "A small turbo that wakes up fast. It runs out of puff when the engine wants lots of air.", price: 2400, compressorEfficiency: 0.7, turbineEfficiency: 0.68, maximumFlow: 0.2, inertia: 0.6, maximumBoost: 1.1, islandFlow: 0.6, islandPr: 1.9 },
  { id: "turbo-t30", massDeltaKg: 15, slot: "turbo", name: "AT-30 Twin-Scroll", description: "A clever turbo that wakes up sooner than its size suggests.", price: 4300, compressorEfficiency: 0.74, turbineEfficiency: 0.76, maximumFlow: 0.26, inertia: 0.75, maximumBoost: 1.4, islandFlow: 0.62, islandPr: 2.1, unlockAfter: "c3" },
  { id: "turbo-t35", massDeltaKg: 17, slot: "turbo", name: "AT-35 Dual Ball", description: "A medium turbo. Good at a lot of different speeds.", price: 3600, compressorEfficiency: 0.74, turbineEfficiency: 0.72, maximumFlow: 0.3, inertia: 1.0, maximumBoost: 1.6, islandFlow: 0.6, islandPr: 2.2, unlockAfter: "c2" },
  { id: "turbo-t45", massDeltaKg: 21, slot: "turbo", name: "AT-45 Billet", description: "A big turbo. Lots of air, but it takes a while to wake up.", price: 5400, compressorEfficiency: 0.77, turbineEfficiency: 0.74, maximumFlow: 0.42, inertia: 1.5, maximumBoost: 2.2, islandFlow: 0.62, islandPr: 2.5, unlockAfter: "c3" },

  // Intercooler
  { id: "ic-none", slot: "intercooler", name: "No Intercooler", description: "Boosted air goes in hot. There is nothing here to cool it.", price: 0, effectiveness: 0, pressureDrop: 0, sinkOffsetK: 0 },
  { id: "ic-small", massDeltaKg: 7, slot: "intercooler", name: "Bar & Plate 450mm", description: "A small cooler in front of the car.", price: 650, effectiveness: 0.62, pressureDrop: 0.06, sinkOffsetK: 0, unlockAfter: "c2" },
  { id: "ic-large", massDeltaKg: 11, slot: "intercooler", name: "Bar & Plate 600mm Race", description: "A big cooler. The air gets much colder, but it is a little harder to push through.", price: 1300, effectiveness: 0.8, pressureDrop: 0.08, sinkOffsetK: 0, unlockAfter: "c3" },
  { id: "ic-w2a", massDeltaKg: 13, slot: "intercooler", name: "Water-to-Air Chargecooler", description: "Uses water to cool the air. Short pipes, and it works really well.", price: 2000, effectiveness: 0.88, pressureDrop: 0.05, sinkOffsetK: 8, unlockAfter: "c4" },

  // Injectors
  { id: "inj-stock", slot: "injectors", name: "OEM 290cc", description: "The fuel squirters the car came with. Fine until you add power.", price: 0, flowCc: 290 },
  { id: "inj-440", slot: "injectors", name: "440cc High-Impedance", description: "Big enough for a small turbo.", price: 520, flowCc: 440 },
  { id: "inj-750", slot: "injectors", name: "750cc", description: "Plenty of fuel for a lot of boost.", price: 880, flowCc: 750, unlockAfter: "c2" },
  { id: "inj-1000", slot: "injectors", name: "1000cc Motorsport", description: "Huge squirters. The idle is a bit lumpy. The power is not.", price: 1250, flowCc: 1000, unlockAfter: "c3" },
  { id: "inj-1300", massDeltaKg: 2, slot: "injectors", name: "1300cc + Twin Pumps", description: "Giant squirters and two pumps, for cars that run E85.", price: 1700, flowCc: 1300, unlockAfter: "c4" },

  // Fuel
  { id: "fuel-95", slot: "fuel", name: "Pump 95 RON", description: "Normal gas from any station.", price: 0, octane: 95, stoichAfr: 14.7, lhvMjKg: 43.4, latentHeatKjKg: 350, egtOffsetC: 0 },
  { id: "fuel-98", slot: "fuel", name: "Premium 98 RON", description: "Stronger gas-station fuel. A little more room before the engine knocks.", price: 250, octane: 98, stoichAfr: 14.7, lhvMjKg: 43.2, latentHeatKjKg: 360, egtOffsetC: 0 },
  { id: "fuel-race", slot: "fuel", name: "Race Fuel 102 RON", description: "Special race gas. It can take more boost before it knocks, and it burns a bit cooler.", price: 900, octane: 102, stoichAfr: 14.7, lhvMjKg: 44.0, latentHeatKjKg: 380, egtOffsetC: -10, unlockAfter: "c3" },
  { id: "fuel-e85", massDeltaKg: 3, slot: "fuel", name: "E85 Ethanol Conversion", description: "Plant fuel. It fights knock and cools the air, but the squirters must spray about half again as much.", price: 1400, octane: 105, stoichAfr: 9.8, lhvMjKg: 29.2, latentHeatKjKg: 850, egtOffsetC: -45, unlockAfter: "c3" },

  // Exhaust
  { id: "exh-stock", slot: "exhaust", name: "OEM Exhaust", description: "The quiet factory exhaust. It holds the gas back.", price: 0, flowCapacity: 0.17, spoolAssist: 0 },
  { id: "exh-catback", massDeltaKg: -5, slot: "exhaust", name: "Sport Cat-Back 2.5in", description: "A sportier back half of the exhaust, with one silencer.", price: 700, flowCapacity: 0.26, spoolAssist: 0.03 },
  { id: "exh-3in", massDeltaKg: -6, slot: "exhaust", name: "3in Turbo-Back System", description: "A big 3-inch exhaust so gas can get out fast.", price: 1350, flowCapacity: 0.42, spoolAssist: 0.08 },
  { id: "exh-header", massDeltaKg: -9, slot: "exhaust", name: "Tubular Manifold + 3.5in", description: "The freest exhaust. The turbo wakes up faster, but it is loud.", price: 2300, flowCapacity: 0.5, spoolAssist: 0.12, unlockAfter: "c4" },

  // Internals
  { id: "int-stock", slot: "internals", name: "OEM Cast Pistons 9.5:1", description: "The pistons the car came with. Fine for normal power.", price: 0, compression: 9.5, bmepLimit: 24, frictionBar: 0 },
  { id: "int-hicomp", massDeltaKg: -0.5, slot: "internals", name: "Forged High-Comp 11.0:1", description: "Tougher pistons that squeeze the air more. Great with no turbo. They knock sooner if you add boost.", price: 1500, compression: 11.0, bmepLimit: 27, frictionBar: 0.02, unlockAfter: "c1" },
  { id: "int-forged", massDeltaKg: -1, slot: "internals", name: "Forged Pistons 9.0:1", description: "Tough pistons shaped for a turbo. They can take a harder push.", price: 1800, compression: 9.0, bmepLimit: 30, frictionBar: 0.02, unlockAfter: "c2" },
  { id: "int-race", massDeltaKg: -2, slot: "internals", name: "Forged Pistons + H-Beam Rods 8.5:1", description: "The toughest pistons and rods. Made for huge boost.", price: 3200, compression: 8.5, bmepLimit: 36, frictionBar: 0.03, unlockAfter: "c4" },

  // Cooling
  { id: "cool-stock", slot: "cooling", name: "OEM Radiator", description: "The small factory radiator and one fan.", price: 0, capacityKw: 260, heatSoakK: 10 },
  { id: "cool-alu", massDeltaKg: -2, slot: "cooling", name: "Aluminium Dual-Core Radiator", description: "A bigger metal radiator with two fans.", price: 600, capacityKw: 330, heatSoakK: 8 },
  { id: "cool-race", massDeltaKg: 3, slot: "cooling", name: "Race Radiator + Oil Cooler", description: "A race radiator, an oil cooler, and vents in the bonnet.", price: 1500, capacityKw: 420, heatSoakK: 5, unlockAfter: "c3" },

  // ECU
  { id: "ecu-stock", slot: "ecu", name: "OEM ECU", description: "The factory brain. Safe, but you can barely change anything.", price: 0, maxBoostTarget: 0.5, timingRange: 0, lambdaRange: [0.85, 0.85], revLimitRange: [7000, 7000], launchControl: false, flatShift: false },
  { id: "ecu-piggy", slot: "ecu", name: "Piggyback Controller", description: "A helper computer. You can change boost, fuel, and a little spark. It can also hold the revs for a launch.", price: 750, maxBoostTarget: 1.1, timingRange: 3, lambdaRange: [0.78, 0.92], revLimitRange: [6500, 7400], launchControl: true, flatShift: false },
  { id: "ecu-standalone", slot: "ecu", name: "Standalone ECU", description: "You can change everything, hold the revs for a launch, and shift without lifting off the gas.", price: 1800, maxBoostTarget: 2.2, timingRange: 6, lambdaRange: [0.73, 1.0], revLimitRange: [6000, 8200], launchControl: true, flatShift: true, unlockAfter: "c2" },

  // Gearbox
  { id: "gbx-oem5", slot: "gearbox", name: "OEM 5-Speed Manual", description: "The normal 5-speed. Big gaps between gears, and shifts take a moment.", price: 0, transmission: "manual", ratios: [3.36, 2.06, 1.42, 1.09, 0.87], adjustable: false, efficiency: 0.955, maxTorqueNm: 420, shiftTimeS: 0.45, torqueDuringShift: 0, weightKg: 40, integratedClutch: false, converterMultiplication: 1, launchRpm: 0 },
  { id: "gbx-6cr", slot: "gearbox", name: "Close-Ratio 6-Speed Manual", description: "Six gears close together, so the engine stays in its happy speed. You can change the gears.", price: 2200, transmission: "manual", ratios: [3.15, 2.19, 1.64, 1.29, 1.06, 0.89], adjustable: true, efficiency: 0.96, maxTorqueNm: 500, shiftTimeS: 0.35, torqueDuringShift: 0, weightKg: 42, integratedClutch: false, converterMultiplication: 1, launchRpm: 0, unlockAfter: "c2" },
  { id: "gbx-auto6", slot: "gearbox", name: "6-Speed Torque-Converter Auto", description: "An automatic. It multiplies twist off the line and shifts by itself, but it wastes a little power.", price: 2600, transmission: "automatic", ratios: [4.04, 2.37, 1.55, 1.16, 0.86, 0.69], adjustable: false, efficiency: 0.915, maxTorqueNm: 620, shiftTimeS: 0.25, torqueDuringShift: 0.5, weightKg: 78, integratedClutch: true, converterMultiplication: 1.9, launchRpm: 2700, unlockAfter: "c3" },
  { id: "gbx-dct7", slot: "gearbox", name: "7-Speed Dual-Clutch", description: "Two clutches, so the next gear is ready. Super fast shifts. It is heavy.", price: 5200, transmission: "dct", ratios: [3.6, 2.32, 1.62, 1.24, 1.0, 0.83, 0.69], adjustable: true, efficiency: 0.95, maxTorqueNm: 650, shiftTimeS: 0.1, torqueDuringShift: 0.85, weightKg: 74, integratedClutch: true, converterMultiplication: 1, launchRpm: 4200, unlockAfter: "c5" },
  { id: "gbx-seq6", slot: "gearbox", name: "6-Speed Sequential Dog Box", description: "A race box. Shifts in a blink, holds huge twist, and the gears whine.", price: 7400, transmission: "sequential", ratios: [2.85, 2.05, 1.62, 1.33, 1.12, 0.96], adjustable: true, efficiency: 0.975, maxTorqueNm: 800, shiftTimeS: 0.06, torqueDuringShift: 0, weightKg: 34, integratedClutch: false, converterMultiplication: 1, launchRpm: 0, unlockAfter: "c7" },

  // Clutch
  { id: "clutch-oem", slot: "clutch", name: "OEM Organic Clutch", description: "The normal clutch. Easy to press. Not very strong.", price: 0, capacityNm: 400, launchRpm: 3000, weightKg: 9, engageS: 0.11 },
  { id: "clutch-stage2", slot: "clutch", name: "Stage 2 Kevlar Clutch", description: "A stronger clutch that is still okay for the street.", price: 650, capacityNm: 520, launchRpm: 3600, weightKg: 9, engageS: 0.07, unlockAfter: "c2" },
  { id: "clutch-twin", slot: "clutch", name: "Twin-Plate Sintered Clutch", description: "Two plates. It holds a lot of twist and launches hard.", price: 1600, capacityNm: 800, launchRpm: 4500, weightKg: 7, engageS: 0.035, unlockAfter: "c4" },

  // Differential
  { id: "diff-open", slot: "differential", name: "OEM Open Differential 3.91", description: "Both wheels get the same twist, so the tyre with less grip spins first.", price: 0, diffType: "open", lockFactor: 0, efficiency: 0.96, finalDrive: 3.91, finalDriveRange: [3.91, 3.91], weightKg: 30 },
  { id: "diff-helical", slot: "differential", name: "Helical LSD", description: "A smooth locking diff. You can also pick the final gear.", price: 1100, diffType: "helical-lsd", lockFactor: 0.45, efficiency: 0.962, finalDrive: 3.91, finalDriveRange: [3.2, 4.6], weightKg: 31, unlockAfter: "c2" },
  { id: "diff-clutch", slot: "differential", name: "1.5-Way Clutch-Pack LSD", description: "Locks the wheels together when you accelerate. Best grip, a tiny bit of drag.", price: 1500, diffType: "clutch-lsd", lockFactor: 0.7, efficiency: 0.955, finalDrive: 3.91, finalDriveRange: [3.2, 4.6], weightKg: 32, unlockAfter: "c3" },

  // Drive layout
  { id: "dt-rwd", slot: "drivetrain", name: "Rear-Wheel Drive (OEM)", description: "The back wheels push. They grip better as the car squats.", price: 0, layout: "rwd", efficiency: 0.94, weightKg: 22, frontTorqueShare: 0, frontWeightShift: 0 },
  { id: "dt-fwd", slot: "drivetrain", name: "Front-Drive Transaxle Conversion", description: "The front wheels push. Lighter, but the front tyres get light when you accelerate, and the wheel can tug.", price: 3000, layout: "fwd", efficiency: 0.955, weightKg: 12, frontTorqueShare: 1, frontWeightShift: 0.05, unlockAfter: "c3" },
  { id: "dt-awd", slot: "drivetrain", name: "All-Wheel Drive Conversion", description: "All four wheels push. Great grip, but the car is heavier.", price: 6500, layout: "awd", efficiency: 0.895, weightKg: 95, frontTorqueShare: 0.4, frontWeightShift: 0.02, unlockAfter: "c7" },

  // Aero kit (changes vs the factory bumpers)
  { id: "aero-stock", slot: "aero", name: "OEM Bumpers", description: "The normal bumpers. At speed the car lifts a little, like most road cars.", price: 0, style: "stock", dragAreaDelta: 0, downforceArea: 0, downforceFront: 0.5, massKg: 0, gripBonus: 0, rollingDelta: 0 },
  { id: "aero-lip", slot: "aero", name: "Front Lip & Side Skirts", description: "A small lip and side skirts. A bit less wind drag, and the nose stays down a little.", price: 650, style: "lip", dragAreaDelta: -0.012, downforceArea: 0.06, downforceFront: 0.9, massKg: 4, gripBonus: 0, rollingDelta: 0 },
  { id: "aero-gt", slot: "aero", name: "GT Aero Kit", description: "A full race kit. It pushes the car down, but it also catches more wind.", price: 2600, style: "gt", dragAreaDelta: 0.015, downforceArea: 0.32, downforceFront: 0.55, massKg: 11, gripBonus: 0, rollingDelta: 0, unlockAfter: "c3" },

  // Rear wing
  { id: "wing-ducktail", slot: "wing", name: "OEM Ducktail", description: "A tiny lip on the boot. Stops the back from lifting.", price: 0, style: "ducktail", dragAreaDelta: 0, downforceArea: 0, downforceFront: 0, massKg: 0, gripBonus: 0, rollingDelta: 0 },
  { id: "wing-lip", slot: "wing", name: "Carbon Lip Spoiler", description: "A small spoiler. A little less drag and a little more grip at the back. Good for drag racing.", price: 380, style: "lip", dragAreaDelta: -0.008, downforceArea: 0.05, downforceFront: 0, massKg: 1, gripBonus: 0, rollingDelta: 0 },
  { id: "wing-gt", slot: "wing", name: "GT Wing 1500 mm", description: "A big wing. The back stays planted, but you can feel the extra wind.", price: 1800, style: "gt", dragAreaDelta: 0.055, downforceArea: 0.5, downforceFront: 0, massKg: 7, gripBonus: 0, rollingDelta: 0, unlockAfter: "c2" },
  { id: "wing-swan", slot: "wing", name: "Swan-Neck Race Wing", description: "A clever race wing. More push-down for the amount of wind it catches.", price: 2900, style: "swan", dragAreaDelta: 0.045, downforceArea: 0.62, downforceFront: 0, massKg: 6, gripBonus: 0, rollingDelta: 0, unlockAfter: "c4" },

  // Body width and tyres
  { id: "body-stock", slot: "body", name: "OEM Coupe + 225 Tyres", description: "The normal two-door body, on 225 tyres.", price: 0, style: "stock", shape: "coupe", dragAreaDelta: 0, downforceArea: 0, downforceFront: 0.5, massKg: 0, gripBonus: 0, rollingDelta: 0, tyreWidthMm: 225, trackDelta: 0 },
  { id: "body-hatch", slot: "body", name: "Lightweight Hatchback + 235 Tyres", description: "A lighter hatchback. Easier to launch. The square back catches more wind at high speed.", price: 1800, style: "stock", shape: "hatchback", dragAreaDelta: 0.035, downforceArea: 0, downforceFront: 0.5, massKg: -35, gripBonus: 0.02, rollingDelta: 0.0002, tyreWidthMm: 235, trackDelta: 0.01, unlockAfter: "c1" },
  { id: "body-sedan", slot: "body", name: "Sport Saloon + 245 Tyres", description: "A four-door with a long boot. Heavier, grippier tyres, and a cleaner shape at high speed.", price: 2600, style: "stock", shape: "sedan", dragAreaDelta: -0.02, downforceArea: 0.025, downforceFront: 0.42, massKg: 45, gripBonus: 0.04, rollingDelta: 0.0004, tyreWidthMm: 245, trackDelta: 0.02, unlockAfter: "c2" },
  { id: "body-light-coupe", slot: "body", name: "Lightweight Club Coupe + 225 Tyres", description: "A lighter two-door. It accelerates harder without fatter tyres dragging.", price: 3200, style: "stock", shape: "light-coupe", dragAreaDelta: -0.015, downforceArea: 0.01, downforceFront: 0.5, massKg: -58, gripBonus: 0.01, rollingDelta: 0, tyreWidthMm: 225, trackDelta: 0, unlockAfter: "c2" },
  { id: "body-fourdoor-coupe", slot: "body", name: "Four-Door GT Fastback + 245 Tyres", description: "A sleek four-door. More grip and a clean tail. A bit heavier.", price: 3900, style: "stock", shape: "four-door-coupe", dragAreaDelta: -0.025, downforceArea: 0.035, downforceFront: 0.44, massKg: 32, gripBonus: 0.045, rollingDelta: 0.00045, tyreWidthMm: 245, trackDelta: 0.025, unlockAfter: "c3" },
  { id: "body-overfender", slot: "body", name: "Bolt-On Overfenders + 255 Tyres", description: "Wider arches and stickier 255 tyres. Better launch, a little more wind drag.", price: 2200, style: "overfender", shape: "coupe", dragAreaDelta: 0.03, downforceArea: 0, downforceFront: 0.5, massKg: 14, gripBonus: 0.06, rollingDelta: 0.0006, tyreWidthMm: 255, trackDelta: 0.035, unlockAfter: "c2" },
  { id: "body-wide", slot: "body", name: "Full Wide-Body Coupe + 285 Tyres", description: "A very wide body and huge tyres. Amazing grip off the line. Heavier, and it catches more wind.", price: 4600, style: "widebody", shape: "coupe", dragAreaDelta: 0.05, downforceArea: 0.04, downforceFront: 0.3, massKg: 22, gripBonus: 0.11, rollingDelta: 0.0011, tyreWidthMm: 285, trackDelta: 0.06, unlockAfter: "c4" },
  { id: "body-executive", slot: "body", name: "Executive Sedan + 245 Tyres", description: "A long luxury four-door. Heavy, and planted at the back.", price: 3400, style: "stock", shape: "executive-sedan", dragAreaDelta: -0.005, downforceArea: 0.02, downforceFront: 0.43, massKg: 72, gripBonus: 0.04, rollingDelta: 0.0004, tyreWidthMm: 245, trackDelta: 0.02, unlockAfter: "c2" },
  { id: "body-executive-overfender", slot: "body", name: "Executive Sedan Overfenders + 265 Tyres", description: "The luxury body with wider arches and wider tyres.", price: 4700, style: "overfender", shape: "executive-sedan", dragAreaDelta: 0.025, downforceArea: 0.02, downforceFront: 0.43, massKg: 88, gripBonus: 0.075, rollingDelta: 0.0007, tyreWidthMm: 265, trackDelta: 0.04, unlockAfter: "c3" },
  { id: "body-executive-wide", slot: "body", name: "Executive Sedan Widebody + 285 Tyres", description: "The luxury body made very wide, with huge tyres.", price: 6100, style: "widebody", shape: "executive-sedan", dragAreaDelta: 0.045, downforceArea: 0.05, downforceFront: 0.38, massKg: 96, gripBonus: 0.11, rollingDelta: 0.0011, tyreWidthMm: 285, trackDelta: 0.06, unlockAfter: "c4" },
  { id: "body-fastback", slot: "body", name: "Rotary Fastback + 235 Tyres", description: "A low, light sports shape with a swept back window.", price: 3100, style: "stock", shape: "rotary-fastback", dragAreaDelta: -0.018, downforceArea: 0.015, downforceFront: 0.5, massKg: -24, gripBonus: 0.025, rollingDelta: 0.0002, tyreWidthMm: 235, trackDelta: 0.01, unlockAfter: "c2" },
  { id: "body-fastback-overfender", slot: "body", name: "Rotary Fastback Overfenders + 255 Tyres", description: "Bolt-on arches and wider tyres on the sports shape.", price: 4900, style: "overfender", shape: "rotary-fastback", dragAreaDelta: 0.012, downforceArea: 0.015, downforceFront: 0.5, massKg: -8, gripBonus: 0.065, rollingDelta: 0.0006, tyreWidthMm: 255, trackDelta: 0.035, unlockAfter: "c3" },
  { id: "body-fastback-wide", slot: "body", name: "Rotary Fastback Widebody + 285 Tyres", description: "Very wide arches and 285 tyres. Ready for the track.", price: 6300, style: "widebody", shape: "rotary-fastback", dragAreaDelta: 0.032, downforceArea: 0.055, downforceFront: 0.42, massKg: 0, gripBonus: 0.115, rollingDelta: 0.0011, tyreWidthMm: 285, trackDelta: 0.06, unlockAfter: "c4" },
  { id: "body-roadster", slot: "body", name: "V8 Hardtop Roadster + 245 Tyres", description: "A short two-seat car with a hard roof.", price: 3900, style: "stock", shape: "roadster", dragAreaDelta: 0.018, downforceArea: 0.01, downforceFront: 0.48, massKg: 24, gripBonus: 0.035, rollingDelta: 0.00035, tyreWidthMm: 245, trackDelta: 0.015, unlockAfter: "c3" },
  { id: "body-roadster-overfender", slot: "body", name: "V8 Roadster Overfenders + 265 Tyres", description: "Wider arches and tyres for the short two-seater.", price: 5300, style: "overfender", shape: "roadster", dragAreaDelta: 0.048, downforceArea: 0.01, downforceFront: 0.48, massKg: 40, gripBonus: 0.075, rollingDelta: 0.0007, tyreWidthMm: 265, trackDelta: 0.04, unlockAfter: "c4" },
  { id: "body-roadster-wide", slot: "body", name: "V8 Roadster Widebody + 285 Tyres", description: "The two-seater made very wide, with huge tyres.", price: 6900, style: "widebody", shape: "roadster", dragAreaDelta: 0.068, downforceArea: 0.05, downforceFront: 0.42, massKg: 48, gripBonus: 0.115, rollingDelta: 0.0011, tyreWidthMm: 285, trackDelta: 0.06, unlockAfter: "c5" },
] as Part[];


const BY_ID = new Map(PARTS.map((p) => [p.id, p]));

export function getPart<K extends SlotId>(slot: K, id: string): PartBySlot[K] {
  const p = BY_ID.get(id);
  if (!p || p.slot !== slot) throw new Error(`Unknown ${slot} part: ${id}`);
  return p as PartBySlot[K];
}

export function findPart(id: string): Part | undefined {
  return BY_ID.get(id);
}

export function partsForSlot(slot: SlotId): Part[] {
  return PARTS.filter((p) => p.slot === slot);
}

export const STOCK_BUILD: Build = {
  engine: "engine-i4-20",
  intake: "intake-stock",
  camshaft: "cam-stock",
  turbo: "turbo-none",
  intercooler: "ic-none",
  injectors: "inj-stock",
  fuel: "fuel-95",
  exhaust: "exh-stock",
  internals: "int-stock",
  cooling: "cool-stock",
  ecu: "ecu-stock",
  gearbox: "gbx-oem5",
  clutch: "clutch-oem",
  differential: "diff-open",
  drivetrain: "dt-rwd",
  aero: "aero-stock",
  wing: "wing-ducktail",
  body: "body-stock",
};

export const STOCK_TUNE: Tune = { boostTarget: 0.5, lambdaTarget: 0.85, timingOffset: 0, revLimit: 7000, gearRatios: [3.36, 2.06, 1.42, 1.09, 0.87], finalDrive: 3.91 };

/** Gear ratios may be re-cut within this fraction of the box's default set. */
export const GEAR_RATIO_RANGE = 0.2;
/** Neighbouring gears must differ by at least this ratio. */
export const MIN_GEAR_STEP = 0.05;

/** Re-cut ratio limits for one gear of a gearbox. */
export function gearRatioLimits(defaultRatio: number): [number, number] {
  return [Math.round(defaultRatio * (1 - GEAR_RATIO_RANGE) * 100) / 100, Math.round(defaultRatio * (1 + GEAR_RATIO_RANGE) * 100) / 100];
}

export function buildCost(build: Build): number {
  return SLOT_ORDER.reduce((sum, s) => sum + getPart(s, build[s]).price, 0);
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Ratios as the fitted gearbox allows: defaults on a fixed box, otherwise each within range and strictly descending. */
function clampRatios(build: Build, ratios: number[] | undefined): number[] {
  const box = getPart("gearbox", build.gearbox);
  if (!box.adjustable || !ratios || ratios.length !== box.ratios.length || ratios.some((r) => !Number.isFinite(r))) return [...box.ratios];
  const out: number[] = [];
  box.ratios.forEach((def, i) => {
    const [lo, hi] = gearRatioLimits(def);
    let r = clamp(Math.round(ratios[i]! * 100) / 100, lo, hi);
    const prev = out[i - 1];
    if (prev !== undefined) r = Math.min(r, Math.round((prev - MIN_GEAR_STEP) * 100) / 100);
    out.push(r);
  });
  return out;
}

/** Clamp a tune to what the installed ECU, gearbox and differential allow. */
export function clampTune(build: Build, tune: Tune): Tune {
  const ecu = getPart("ecu", build.ecu);
  const diff = getPart("differential", build.differential);
  return {
    boostTarget: clamp(tune.boostTarget, 0, ecu.maxBoostTarget),
    lambdaTarget: clamp(tune.lambdaTarget, ecu.lambdaRange[0], ecu.lambdaRange[1]),
    timingOffset: clamp(tune.timingOffset, -ecu.timingRange, ecu.timingRange),
    revLimit: clamp(tune.revLimit, ecu.revLimitRange[0], ecu.revLimitRange[1]),
    gearRatios: clampRatios(build, tune.gearRatios),
    finalDrive: clamp(Number.isFinite(tune.finalDrive) ? tune.finalDrive : diff.finalDrive, diff.finalDriveRange[0], diff.finalDriveRange[1]),
  };
}
