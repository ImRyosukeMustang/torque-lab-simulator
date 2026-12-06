import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { getPart, SLOT_LABEL } from "../sim/parts";
import type { SlotId } from "../sim/types";
import { uiSound } from "../uiSound";
import { useGame } from "../store";
import { BENCH_DROPOFF, BENCH_PICKUP, SLOT_FOCUS, type Vec3 } from "./layout";

function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  const k = THREE.MathUtils.clamp(t, 0, 1);
  const e = k * k * (3 - 2 * k);
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
}

function arc(a: Vec3, b: Vec3, t: number, lift: number): Vec3 {
  const p = lerp3(a, b, t);
  return [p[0], p[1] + Math.sin(THREE.MathUtils.clamp(t, 0, 1) * Math.PI) * lift, p[2]];
}

const steel = "#9aa0a6";
const iron = "#3e4146";
const freshMetal = "#d08a2a";

function Mat({ color, fresh, heat = false }: { color: string; fresh: boolean; heat?: boolean }) {
  return <meshStandardMaterial color={fresh ? freshMetal : color} metalness={fresh ? 0.82 : 0.72} roughness={fresh ? 0.28 : 0.42} emissive={fresh ? "#f0a028" : "#000"} emissiveIntensity={fresh ? 0.28 : heat ? 0.05 : 0} />;
}

/** A small, readable version of the real part — not a crate. */
function PartShape({ slot, fresh }: { slot: SlotId; fresh: boolean }) {
  switch (slot) {
    case "turbo":
      return (
        <group>
          <mesh rotation-y={Math.PI / 2} castShadow><torusGeometry args={[0.09, 0.045, 14, 28]} /><Mat color={iron} fresh={false} heat /></mesh>
          <mesh position={[0.1, 0, 0]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.048, 0.048, 0.08, 16]} /><Mat color={steel} fresh={fresh} /></mesh>
          <mesh position={[0.18, 0, 0]} rotation-y={Math.PI / 2} castShadow><torusGeometry args={[0.095, 0.05, 14, 28]} /><Mat color={steel} fresh={fresh} /></mesh>
          <mesh position={[0.24, 0, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.055, 0.03, 0.03, 8]} /><Mat color={steel} fresh={fresh} /></mesh>
        </group>
      );
    case "engine":
      return (
        <group>
          <mesh castShadow><boxGeometry args={[0.42, 0.22, 0.28]} /><Mat color={iron} fresh={fresh} /></mesh>
          <mesh position={[0, 0.16, 0]} castShadow><boxGeometry args={[0.4, 0.1, 0.26]} /><Mat color={steel} fresh={fresh} /></mesh>
          <mesh position={[0.22, 0.02, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.06, 0.06, 0.06, 16]} /><Mat color={steel} fresh={fresh} /></mesh>
        </group>
      );
    case "intake":
      return (
        <group>
          <mesh position={[-0.12, 0, 0]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.09, 0.07, 0.1, 20]} /><Mat color="#2c3136" fresh={fresh} /></mesh>
          <mesh rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.035, 0.035, 0.28, 12]} /><Mat color={steel} fresh={fresh} /></mesh>
        </group>
      );
    case "camshaft":
      return (
        <group rotation-z={Math.PI / 2}>
          <mesh castShadow><cylinderGeometry args={[0.018, 0.018, 0.46, 12]} /><Mat color={steel} fresh={fresh} /></mesh>
          {[-0.14, -0.04, 0.06, 0.16].map((x) => (
            <mesh key={x} position={[0, 0, x]} rotation-x={x} castShadow><boxGeometry args={[0.07, 0.012, 0.04]} /><Mat color={steel} fresh={fresh} /></mesh>
          ))}
        </group>
      );
    case "intercooler":
      return (
        <group>
          <mesh castShadow><boxGeometry args={[0.08, 0.28, 0.46]} /><Mat color={steel} fresh={fresh} /></mesh>
          {[-0.14, 0, 0.14].map((z) => (
            <mesh key={z} position={[0.05, 0, z]}><boxGeometry args={[0.012, 0.24, 0.08]} /><Mat color="#6b7177" fresh={fresh} /></mesh>
          ))}
          <mesh position={[0, 0, 0.28]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.04, 0.04, 0.08, 12]} /><Mat color={steel} fresh={fresh} /></mesh>
        </group>
      );
    case "injectors":
      return (
        <group>
          <mesh castShadow><cylinderGeometry args={[0.02, 0.02, 0.34, 10]} /><Mat color={steel} fresh={fresh} /></mesh>
          {[-0.1, -0.03, 0.04, 0.11].map((x) => (
            <mesh key={x} position={[x, -0.05, 0]} castShadow><cylinderGeometry args={[0.018, 0.012, 0.08, 10]} /><Mat color="#b03a26" fresh={fresh} /></mesh>
          ))}
        </group>
      );
    case "fuel":
      return (
        <group>
          <mesh castShadow><boxGeometry args={[0.16, 0.22, 0.12]} /><Mat color="#b3422d" fresh={fresh} /></mesh>
          <mesh position={[0.04, 0.14, 0]}><cylinderGeometry args={[0.015, 0.015, 0.06, 8]} /><Mat color={steel} fresh={fresh} /></mesh>
          <mesh position={[0, 0.08, 0.062]}><boxGeometry args={[0.08, 0.04, 0.004]} /><Mat color="#e9a52d" fresh={fresh} /></mesh>
        </group>
      );
    case "exhaust":
      return (
        <group>
          <mesh rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.045, 0.045, 0.22, 16]} /><Mat color={iron} fresh={fresh} heat /></mesh>
          <mesh position={[0.16, 0.04, 0]} rotation-z={Math.PI / 3} castShadow><cylinderGeometry args={[0.028, 0.028, 0.18, 12]} /><Mat color={steel} fresh={fresh} heat /></mesh>
        </group>
      );
    case "internals":
      return (
        <group>
          <mesh position={[0, 0.06, 0]} castShadow><cylinderGeometry args={[0.055, 0.055, 0.07, 20]} /><Mat color={steel} fresh={fresh} /></mesh>
          <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.04, 0.05, 0.02, 16]} /><Mat color={steel} fresh={fresh} /></mesh>
          <mesh position={[0, -0.04, 0]}><boxGeometry args={[0.02, 0.12, 0.045]} /><Mat color={steel} fresh={fresh} /></mesh>
        </group>
      );
    case "cooling":
      return (
        <group>
          <mesh castShadow><boxGeometry args={[0.06, 0.32, 0.4]} /><Mat color={fresh ? freshMetal : "#26292c"} fresh={fresh} /></mesh>
          <mesh position={[0.04, 0, 0]}><boxGeometry args={[0.01, 0.26, 0.32]} /><Mat color={steel} fresh={fresh} /></mesh>
        </group>
      );
    case "ecu":
      return (
        <group>
          <mesh castShadow><boxGeometry args={[0.18, 0.05, 0.13]} /><Mat color="#1a1c1f" fresh={fresh} /></mesh>
          <mesh position={[0.06, 0.03, 0.03]}><boxGeometry args={[0.02, 0.008, 0.02]} /><meshStandardMaterial color="#3fd04a" emissive="#3fd04a" emissiveIntensity={0.8} /></mesh>
        </group>
      );
    case "gearbox":
      return (
        <group>
          <mesh castShadow><boxGeometry args={[0.28, 0.16, 0.18]} /><Mat color={iron} fresh={fresh} /></mesh>
          <mesh position={[0.08, 0.12, 0]}><cylinderGeometry args={[0.012, 0.012, 0.1, 8]} /><Mat color={steel} fresh={fresh} /></mesh>
          <mesh position={[0.08, 0.17, 0.03]} rotation-x={0.6}><cylinderGeometry args={[0.012, 0.012, 0.08, 8]} /><Mat color="#1a1c1f" fresh={fresh} /></mesh>
        </group>
      );
    case "clutch":
      return (
        <group rotation-z={Math.PI / 2}>
          <mesh castShadow><cylinderGeometry args={[0.11, 0.11, 0.03, 24]} /><Mat color={iron} fresh={fresh} /></mesh>
          <mesh><cylinderGeometry args={[0.03, 0.03, 0.04, 12]} /><Mat color={steel} fresh={fresh} /></mesh>
        </group>
      );
    case "differential":
      return (
        <group>
          <mesh castShadow><sphereGeometry args={[0.09, 18, 14]} /><Mat color={iron} fresh={fresh} /></mesh>
          <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.025, 0.025, 0.36, 10]} /><Mat color={steel} fresh={fresh} /></mesh>
        </group>
      );
    case "drivetrain":
      return (
        <mesh rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.025, 0.025, 0.55, 12]} /><Mat color={steel} fresh={fresh} /></mesh>
      );
    case "aero":
      return (
        <group>
          <mesh castShadow><boxGeometry args={[0.42, 0.02, 0.16]} /><Mat color="#1a1c1f" fresh={fresh} /></mesh>
          <mesh position={[0.18, 0.03, 0]} rotation-z={-0.4}><boxGeometry args={[0.12, 0.015, 0.14]} /><Mat color="#1a1c1f" fresh={fresh} /></mesh>
        </group>
      );
    case "wing":
      return (
        <group>
          <mesh position={[0, 0.12, 0]} castShadow><boxGeometry args={[0.16, 0.025, 0.48]} /><Mat color="#1a1c1f" fresh={fresh} /></mesh>
          {[-0.12, 0.12].map((z) => (
            <mesh key={z} position={[0, 0.05, z]}><boxGeometry args={[0.03, 0.12, 0.02]} /><Mat color={steel} fresh={fresh} /></mesh>
          ))}
        </group>
      );
    case "body":
      return (
        <group rotation-x={Math.PI / 2}>
          <mesh castShadow><torusGeometry args={[0.14, 0.045, 12, 24]} /><Mat color="#1b1c1e" fresh={fresh} /></mesh>
          <mesh><cylinderGeometry args={[0.08, 0.08, 0.04, 16]} /><Mat color={steel} fresh={fresh} /></mesh>
        </group>
      );
  }
}

/** New part leaves the back bench, the old part is set down there, then the new one goes into the bay. */
export function PartSwap() {
  const swap = useGame((s) => s.partSwap);
  const fresh = useRef<THREE.Group>(null);
  const old = useRef<THREE.Group>(null);
  const label = useRef<THREE.Group>(null);
  const flags = useRef({ lift: false, drop: false, seat: false });

  useEffect(() => {
    flags.current = { lift: false, drop: false, seat: false };
  }, [swap?.started]);

  useFrame(() => {
    if (!swap || !fresh.current || !old.current) return;
    const bay = SLOT_FOCUS[swap.slot].target;
    const hover: Vec3 = [bay[0], bay[1] + 0.42, bay[2]];
    const t = (performance.now() - swap.started) / 1000;
    const leave = arc(BENCH_PICKUP, hover, (t - 0.12) / 0.7, 0.55);
    const fit = arc(hover, bay, (t - 0.95) / 0.95, 0.18);
    const pull = t < 0.4 ? bay : arc(bay, BENCH_DROPOFF, (t - 0.4) / 0.75, 0.4);
    const flying = t < 0.95 ? leave : fit;
    fresh.current.position.set(flying[0], flying[1], flying[2]);
    fresh.current.rotation.y = t * 1.4;
    old.current.position.set(pull[0], pull[1], pull[2]);
    old.current.visible = t < 2.2;
    label.current?.position.set(flying[0], flying[1] + 0.28, flying[2]);
    if (!flags.current.lift && t > 0.12) {
      flags.current.lift = true;
      uiSound.lift();
    }
    if (!flags.current.drop && t > 1.15) {
      flags.current.drop = true;
      uiSound.seat();
    }
    if (!flags.current.seat && t > 1.9) {
      flags.current.seat = true;
      uiSound.seat();
    }
  });

  if (!swap) return null;
  const next = getPart(swap.slot, swap.newId);
  const prev = getPart(swap.slot, swap.oldId);
  return (
    <group>
      <group ref={old} position={SLOT_FOCUS[swap.slot].target}>
        <PartShape slot={swap.slot} fresh={false} />
      </group>
      <group ref={fresh} position={BENCH_PICKUP}>
        <PartShape slot={swap.slot} fresh />
      </group>
      <group ref={label} position={BENCH_PICKUP}>
        <Html center distanceFactor={7} style={{ pointerEvents: "none" }}>
          <div style={{ background: "rgba(12,12,14,0.86)", color: "#fff", border: "1px solid #f0a028", borderRadius: 8, padding: "6px 10px", fontSize: 12, whiteSpace: "nowrap" }}>
            <b>{next.name}</b> off the bench
            <div style={{ opacity: 0.75 }}>{prev.name} goes back on the bench</div>
          </div>
        </Html>
      </group>
    </group>
  );
}
