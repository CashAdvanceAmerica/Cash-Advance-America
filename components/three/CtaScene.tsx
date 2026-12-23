"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { Emblem } from "./Emblem";

/** Gold coin with a raised rim and a star struck on both faces. */
function Coin({ position, scale, speed }: { position: [number, number, number]; scale: number; speed: number }) {
  const ref = useRef<THREE.Group>(null);
  const star = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + Math.PI / 2;
      const r = i % 2 ? 0.24 : 0.56;
      if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.26, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }).center();
  }, []);
  useEffect(() => () => star.dispose(), [star]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * speed;
  });
  return (
    <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.8} position={position}>
      <group ref={ref} scale={scale}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 0.16, 56]} />
          <meshPhysicalMaterial color="#e9a63a" metalness={0.95} roughness={0.28} clearcoat={0.6} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.92, 0.1, 16, 64]} />
          <meshPhysicalMaterial color="#f4c877" metalness={1} roughness={0.2} />
        </mesh>
        <mesh geometry={star}>
          <meshPhysicalMaterial color="#ffe2a3" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
    </Float>
  );
}

function Shield() {
  const ref = useRef<THREE.Group>(null);
  useFrame((s, dt) => {
    if (!ref.current) return;
    const t = s.clock.elapsedTime;
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, Math.sin(t * 0.5) * 0.45 - 0.15 + s.pointer.x * 0.3, 3, dt);
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, 0.08 - s.pointer.y * 0.2, 3, dt);
    ref.current.position.y = Math.sin(t * 0.9) * 0.08;
  });
  return (
    <group ref={ref}>
      <Emblem scale={0.85} />
    </group>
  );
}

/** Brand shield among floating coins, shown beside the call to action. */
export default function CtaScene({ active }: { active: boolean }) {
  return (
    <Canvas dpr={[1, 1.5]} frameloop={active ? "always" : "never"} camera={{ position: [0, 0, 8], fov: 38 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 5, 6]} intensity={2.6} color="#fff4e0" />
      <pointLight position={[-4, -2, 3]} intensity={14} color="#e71d3b" />
      <Environment resolution={128}>
        <Lightformer intensity={2.2} position={[0, 4, -5]} scale={[10, 2, 1]} />
        <Lightformer intensity={1.6} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#ff5a6e" />
        <Lightformer intensity={1.6} position={[5, 0, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} color="#5b8cff" />
      </Environment>
      <Shield />
      <Coin position={[-2.05, 1.2, -0.6]} scale={0.48} speed={0.9} />
      <Coin position={[2.05, 0.7, -0.3]} scale={0.56} speed={-0.7} />
      <Coin position={[1.75, -1.5, 0.3]} scale={0.4} speed={1.1} />
      <Coin position={[-1.9, -1.25, 0.2]} scale={0.6} speed={-0.8} />
    </Canvas>
  );
}
