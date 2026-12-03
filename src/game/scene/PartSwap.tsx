import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { getPart, SLOT_LABEL } from "../sim/parts";
import { useGame } from "../store";
import { SLOT_FOCUS } from "./layout";

const BENCH: [number, number, number] = [2.55, 0.92, -1.55];

function lerp3(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  const k = THREE.MathUtils.clamp(t, 0, 1);
  const e = k * k * (3 - 2 * k);
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
}

/** New part lands on the bench, the old part comes off the engine, then the new one goes in. */
export function PartSwap() {
  const swap = useGame((s) => s.partSwap);
  const fresh = useRef<THREE.Mesh>(null);
  const old = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (!swap) return;
    const bay = SLOT_FOCUS[swap.slot].target;
    const lift: [number, number, number] = [bay[0], bay[1] + 0.55, bay[2]];
    const t = (performance.now() - swap.started) / 1000;
    const arrive = lerp3([-1.2, 1.6, -2.4], BENCH, t / 0.55);
    const pull = t < 0.55 ? bay : lerp3(bay, [BENCH[0] - 0.45, BENCH[1], BENCH[2] + 0.35], (t - 0.55) / 0.7);
    const fit = t < 1.25 ? BENCH : lerp3(lift, bay, (t - 1.25) / 0.9);
    if (fresh.current) {
      const p = t < 1.25 ? arrive : fit;
      fresh.current.position.set(p[0], p[1] + Math.sin(Math.min(t, 1.25) * 6) * 0.03, p[2]);
      fresh.current.visible = true;
    }
    if (old.current) {
      old.current.position.set(pull[0], pull[1], pull[2]);
      old.current.visible = t < 2.15;
    }
  });
  if (!swap) return null;
  const next = getPart(swap.slot, swap.newId);
  const prev = getPart(swap.slot, swap.oldId);
  return (
    <group>
      <mesh position={BENCH} receiveShadow>
        <boxGeometry args={[1.1, 0.08, 0.7]} />
        <meshStandardMaterial color="#3a3d42" metalness={0.4} roughness={0.6} />
      </mesh>
      <mesh ref={old}>
        <boxGeometry args={[0.28, 0.18, 0.22]} />
        <meshStandardMaterial color="#6a6e74" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh ref={fresh}>
        <boxGeometry args={[0.32, 0.2, 0.24]} />
        <meshStandardMaterial color="#d08a2a" metalness={0.75} roughness={0.28} emissive="#f0a028" emissiveIntensity={0.35} />
      </mesh>
      <Html position={[BENCH[0], BENCH[1] + 0.42, BENCH[2]]} center distanceFactor={6} style={{ pointerEvents: "none" }}>
        <div style={{ background: "rgba(12,12,14,0.86)", color: "#fff", border: "1px solid #f0a028", borderRadius: 8, padding: "6px 10px", fontSize: 12, whiteSpace: "nowrap" }}>
          <b>{next.name}</b> onto the car
          <div style={{ opacity: 0.75 }}>{prev.name} comes off the {SLOT_LABEL[swap.slot].toLowerCase()}</div>
        </div>
      </Html>
    </group>
  );
}
