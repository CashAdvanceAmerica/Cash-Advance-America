"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { MotionValue } from "motion/react";

/** Gyroscope of metallic rings + gold dust, spun by scroll progress. Rendered behind the credit gauge. */
function Rings({ progress }: { progress?: MotionValue<number> }) {
  const g = useRef<THREE.Group>(null);
  const rings = useMemo(
    () => [
      { r: 2.3, t: 0.045, color: "#e9a63a", rot: [1.2, 0.2, 0] as const, speed: 0.25 },
      { r: 2.0, t: 0.06, color: "#d0112f", rot: [0.4, 1.1, 0.3] as const, speed: -0.32 },
      { r: 1.7, t: 0.05, color: "#e9edf5", rot: [1.9, 0.6, 0.9] as const, speed: 0.4 },
      { r: 2.6, t: 0.02, color: "#2c62be", rot: [0.9, -0.4, 1.4] as const, speed: -0.18 },
    ],
    [],
  );
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((s, dt) => {
    const p = progress?.get() ?? 0;
    refs.current.forEach((m, i) => {
      if (!m) return;
      m.rotation.x += rings[i].speed * dt;
      m.rotation.y += rings[i].speed * 0.6 * dt;
    });
    if (g.current) {
      g.current.rotation.z = p * Math.PI * 1.2;
      g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, (s.pointer.x || 0) * 0.3, 3, dt);
    }
  });
  return (
    <group ref={g}>
      {rings.map((r, i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m; }} rotation={r.rot as unknown as THREE.Euler}>
          <torusGeometry args={[r.r, r.t, 24, 200]} />
          <meshPhysicalMaterial color={r.color} metalness={0.9} roughness={0.18} clearcoat={1} emissive={r.color} emissiveIntensity={0.12} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[1.25, 64, 64]} />
        <meshPhysicalMaterial color="#0f2555" metalness={0.2} roughness={0.05} transmission={0.6} thickness={1.2} transparent opacity={0.55} clearcoat={1} />
      </mesh>
    </group>
  );
}

export default function OrbitScene({ progress }: { progress?: MotionValue<number> }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden>
      <Canvas dpr={[1, 1.5]} frameloop={visible ? "always" : "never"} camera={{ position: [0, 0, 7], fov: 40 }} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.3} />
        <directionalLight position={[3, 4, 5]} intensity={2} />
        <pointLight position={[-4, -2, 2]} intensity={14} color="#d0112f" />
        <Environment resolution={128}>
          <Lightformer intensity={2} position={[0, 4, -5]} scale={[10, 2, 1]} />
          <Lightformer intensity={1.5} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#ff6b7d" />
          <Lightformer intensity={1.5} position={[5, 0, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} color="#6b9bff" />
        </Environment>
        <Rings progress={progress} />
      </Canvas>
    </div>
  );
}
