// 3D layout constants (car space: car faces +X, origin at floor centre).
import type { SlotId } from "../sim/types";

export const SCENE_COLORS = {
  paint: "#9e3b1a",
  trim: "#15171a",
  rubber: "#1b1c1e",
  rim: "#9ea3a8",
  glass: "#10161c",
  steel: "#8d9297",
  castIron: "#3a3c3f",
  aluminium: "#b9bdc1",
  blackPlastic: "#1e2023",
  hose: "#2a2c2f",
  caliper: "#c58a1c",
  highlight: "#f0a028",
  floor: "#4a4c4f",
  wall: "#24272b",
};

export type Vec3 = [number, number, number];

/** Where the camera looks for each component, and from where. */
export const SLOT_FOCUS: Record<SlotId, { target: Vec3; camera: Vec3 }> = {
  engine: { target: [1.02, 0.62, 0], camera: [2.4, 2.2, 1.5] },
  intake: { target: [1.5, 0.66, -0.38], camera: [2.5, 2.0, -1.4] },
  camshaft: { target: [1.02, 0.82, 0], camera: [1.9, 2.1, 0.8] },
  turbo: { target: [1.08, 0.7, 0.42], camera: [1.05, 2.35, 1.15] },
  intercooler: { target: [1.95, 0.52, 0], camera: [3.4, 1.15, 0.9] },
  injectors: { target: [1.02, 0.84, -0.14], camera: [1.6, 2.05, -1.0] },
  fuel: { target: [0.72, 0.72, -0.3], camera: [1.35, 1.95, -1.15] },
  exhaust: { target: [0.98, 0.6, 0.34], camera: [0.75, 2.1, 1.3] },
  internals: { target: [1.03, 0.46, 0.05], camera: [1.75, 1.75, 1.25] },
  cooling: { target: [1.8, 0.52, 0], camera: [3.0, 1.5, 1.25] },
  ecu: { target: [0.76, 0.58, -0.48], camera: [1.45, 1.95, -1.3] },
  gearbox: { target: [0.45, 0.3, 0], camera: [0.6, 0.45, 2.9] },
  clutch: { target: [0.62, 0.35, 0], camera: [0.9, 0.5, 2.7] },
  differential: { target: [-1.33, 0.3, 0], camera: [-2.6, 0.5, 2.4] },
  drivetrain: { target: [0, 0.45, 0], camera: [3.2, 0.9, 4.2] },
  aero: { target: [1.6, 0.35, 0], camera: [4.2, 0.7, 2.6] },
  wing: { target: [-1.9, 1.05, 0], camera: [-3.6, 1.7, 2.2] },
  body: { target: [0, 0.5, 0], camera: [0.2, 1.0, 5.6] },
};

export const VIEWS = {
  exterior: { target: [0, 0.6, 0] as Vec3, camera: [4.2, 1.75, 3.9] as Vec3 },
  bay: { target: [1.22, 0.62, 0] as Vec3, camera: [3.3, 2.5, 1.9] as Vec3 },
  dyno: { target: [0.4, 0.6, 0] as Vec3, camera: [3.9, 2.0, 3.6] as Vec3 },
  paint: { target: [0, 0.55, 0] as Vec3, camera: [3.8, 1.45, 3.5] as Vec3 },
  /** Wide enough to see the back bench and the open engine bay at once. */
  install: { target: [0.7, 0.8, -1.15] as Vec3, camera: [3.6, 2.2, 2.8] as Vec3 },
};

/** Wooden benches already standing in the garage. Parts are picked up off the back one. */
export const WORKBENCHES: { position: Vec3; rotation: number }[] = [
  { position: [0.4, 0, -3.15], rotation: 0 },
];
/** Big parts bench along the left wall. Paint cans and spare parts live on it. */
export const SIDE_BENCH: Vec3 = [-4.85, 0, -0.15];
/** Where a paint can lifts off the side bench. */
export const COLOR_PICKUP: Vec3 = [-3.7, 1.16, -0.15];
/** Top of the back bench, clear of the toolbox and the spare head. */
export const BENCH_PICKUP: Vec3 = [0.62, 1.02, -2.98];
/** Empty spot on the same bench where the old part is set down. */
export const BENCH_DROPOFF: Vec3 = [-0.55, 1.02, -3.15];

export const WHEEL = { radius: 0.33, frontX: 1.33, rearX: -1.33, z: 0.8 };
