"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { EAGLE_LAYERS, type EagleLayer } from "@/components/brand/eagle-paths";
import type { MotionValue } from "motion/react";

type Progress = MotionValue<number> | undefined;

/* ───────── Materials ───────── */
function useMaterials() {
  return useMemo(() => {
    const m = (p: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(p);
    return {
      white: m({ color: "#f4f6fb", roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: new THREE.Color("#c9d6ff") }),
      red: m({ color: "#c9263a", roughness: 0.28, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.2 }),
      gold: m({ color: "#f0c56a", roughness: 0.28, metalness: 0.65, clearcoat: 0.8, emissive: new THREE.Color("#6b4300"), emissiveIntensity: 0.35 }),
      navy: m({ color: "#081a3a", roughness: 0.4, metalness: 0.6 }),
      royal: m({ color: "#163f86", roughness: 0.3, metalness: 0.55, clearcoat: 1 }),
      eye: m({ color: "#e8b54d", roughness: 0.15, metalness: 0.9, emissive: new THREE.Color("#7a4d00"), emissiveIntensity: 0.6 }),
      star: m({ color: "#ffffff", roughness: 0.1, metalness: 0.2, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.35 }),
    } satisfies Record<EagleLayer["fill"], THREE.Material>;
  }, []);
}

/* ───────── Eagle sculpture: the brand mark, extruded into layered 3D relief ───────── */
function Eagle({ pointer, progress }: { pointer: React.RefObject<{ x: number; y: number }>; progress: Progress }) {
  const group = useRef<THREE.Group>(null);
  const mats = useMaterials();

  const meshes = useMemo(() => {
    const loader = new SVGLoader();
    return EAGLE_LAYERS.map((layer) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${layer.d}"/></svg>`;
      const shapes = loader.parse(svg).paths.flatMap((p) => p.toShapes());
      const depth = layer.fill === "star" || layer.fill === "eye" ? 0.6 : layer.fill === "navy" ? 1.2 : 3.2;
      const geo = new THREE.ExtrudeGeometry(shapes, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.6,
        bevelSize: 0.35,
        bevelSegments: 4,
        curveSegments: 24,
      });
      // Place detail layers (feather cuts, eye, stars) on the front face of the layer beneath them.
      const z =
        layer.fill === "navy" || layer.fill === "eye" ? 7.1
        : layer.fill === "star" ? 4.0
        : layer.depth === 4 ? 7.5
        : layer.depth * 1.6;
      return { geo, layer, z };
    });
  }, []);

  useEffect(() => () => meshes.forEach((m) => m.geo.dispose()), [meshes]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const p = pointer.current ?? { x: 0, y: 0 };
    const s = progress?.get() ?? 0; // 0 → 1 as the hero scrolls away
    // Intro: the sculpture swings in from a side angle during the first seconds.
    const intro = Math.max(0, 1 - t / 2.2);
    const introEase = intro * intro * (3 - 2 * intro);
    const targetY = 0.12 + p.x * 0.28 + Math.sin(t * 0.35) * 0.06 - introEase * 1.4 + s * 1.6;
    const targetX = 0.06 - p.y * 0.2 + Math.cos(t * 0.3) * 0.03 + s * 0.35;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 3, dt);
    g.position.y = Math.sin(t * 0.8) * 0.08 + s * 1.2;
    g.position.z = THREE.MathUtils.damp(g.position.z, -introEase * 3 - s * 2.5, 3, dt);
  });

  return (
    <group ref={group}>
      {/* SVG space is y-down; flip and center the 120×100 viewBox. */}
      <group scale={[0.034, -0.034, 0.034]} position={[-2.04, 1.75, 0]}>
        {meshes.map(({ geo, layer, z }, i) => (
          <mesh key={i} geometry={geo} material={mats[layer.fill]} position={[0, 0, z]} castShadow />
        ))}
      </group>
    </group>
  );
}

/* ───────── Flowing ribbons (red / white / blue) ───────── */
function Ribbon({ color, offset, y, z, width = 0.16, speed = 0.5, progress }: { color: string; offset: number; y: number; z: number; width?: number; speed?: number; progress?: Progress }) {
  const mesh = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(14, width, 220, 1), [width]);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);

  useFrame((state) => {
    const t = state.clock.elapsedTime * speed + offset + (progress?.get() ?? 0) * 6;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const by = base[i * 3 + 1];
      const wave = Math.sin(x * 0.55 + t) * 0.45 + Math.sin(x * 0.23 - t * 0.7) * 0.35;
      const twist = Math.sin(x * 0.4 + t * 0.8) * 0.9;
      pos.setXYZ(i, x, by * Math.cos(twist) + wave, by * Math.sin(twist) + Math.cos(x * 0.3 + t) * 0.5);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <mesh ref={mesh} geometry={geo} position={[0, y, z]} rotation={[0, 0, -0.18]}>
      <meshPhysicalMaterial color={color} side={THREE.DoubleSide} roughness={0.25} metalness={0.35} clearcoat={1} transparent opacity={0.92} />
    </mesh>
  );
}


/* ───────── Orbiting chips: small glass/metal blocks and coins circling the eagle ───────── */
const CHIP_COLORS = ["#D9B56D", "#c9263a", "#f4f6fb", "#1d4ea3"];
function OrbitChips({ progress }: { progress: Progress }) {
  const group = useRef<THREE.Group>(null);
  const items = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        a: (i / 14) * Math.PI * 2,
        r: 3.1 + (i % 3) * 0.22,
        s: 0.16 + ((i * 37) % 10) / 70,
        coin: i % 4 === 1,
        color: CHIP_COLORS[i % CHIP_COLORS.length],
        spin: 0.5 + ((i * 13) % 7) / 7,
      })),
    [],
  );
  const refs = useRef<(THREE.Object3D | null)[]>([]);
  const ring = useMemo(() => {
    const pts = new THREE.EllipseCurve(0, 0, 3.25, 3.25, 0, Math.PI * 2).getPoints(160);
    return new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p.x, p.y, 0)));
  }, []);
  useEffect(() => () => ring.dispose(), [ring]);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.18 + (progress?.get() ?? 0) * 2.5;
    items.forEach((it, i) => {
      const o = refs.current[i];
      if (!o) return;
      const a = it.a + t;
      o.position.set(Math.cos(a) * it.r, Math.sin(a) * it.r * 0.92, Math.sin(a * 2 + i) * 0.25);
      o.rotation.x = state.clock.elapsedTime * it.spin;
      o.rotation.y = state.clock.elapsedTime * it.spin * 0.7;
    });
  });

  return (
    <group ref={group} rotation={[1.2, 0.15, -0.25]} position={[0.1, 0.1, -0.6]}>
      <lineLoop geometry={ring}>
        <lineBasicMaterial color="#D9B56D" transparent opacity={0.28} />
      </lineLoop>
      {items.map((it, i) =>
        it.coin ? (
          <mesh key={i} ref={(m) => { refs.current[i] = m; }} scale={it.s * 0.95}>
            <cylinderGeometry args={[1, 1, 0.22, 40]} />
            <meshPhysicalMaterial color="#e8c26e" metalness={1} roughness={0.22} clearcoat={1} />
          </mesh>
        ) : (
          <RoundedBox key={i} ref={(m: THREE.Mesh | null) => { refs.current[i] = m; }} args={[1, 1, 1]} radius={0.18} smoothness={3} scale={it.s}>
            <meshPhysicalMaterial color={it.color} metalness={0.55} roughness={0.25} clearcoat={1} />
          </RoundedBox>
        ),
      )}
    </group>
  );
}

/* ───────── Drifting star-dust ───────── */
function Dust({ count = 260 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * 16;
      a[i * 3 + 1] = (Math.random() - 0.5) * 9;
      a[i * 3 + 2] = -Math.random() * 8 - 1;
    }
    return a;
  }, [count]);
  useFrame((s) => {
    if (ref.current) ref.current.rotation.y = s.clock.elapsedTime * 0.015;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} color="#e8cd93" transparent opacity={0.7} sizeAttenuation depthWrite={false} />
    </points>
  );
}

function CameraRig({ pointer }: { pointer: React.RefObject<{ x: number; y: number }> }) {
  const { camera } = useThree();
  useFrame((_, dt) => {
    const p = pointer.current ?? { x: 0, y: 0 };
    camera.position.x = THREE.MathUtils.damp(camera.position.x, p.x * 0.4, 2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.2 + p.y * 0.25, 2, dt);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene({ progress }: { progress?: MotionValue<number> }) {
  const wrap = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    if (wrap.current) io.observe(wrap.current);
    return () => {
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrap}
      className="absolute inset-0 -mx-10"
      aria-hidden
      style={{
        maskImage: "radial-gradient(ellipse 60% 62% at 55% 48%, #000 62%, transparent 100%)",
        WebkitMaskImage: "radial-gradient(ellipse 60% 62% at 55% 48%, #000 62%, transparent 100%)",
      }}
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0.2, 9], fov: 34 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[4, 6, 6]} intensity={2.8} color="#fff4e0" />
        <directionalLight position={[-3, 2, 8]} intensity={0.9} color="#dfe8ff" />
        <pointLight position={[-6, -2, 2]} intensity={10} color="#c9263a" />
        <pointLight position={[5, 2, -2]} intensity={40} color="#3b6fd8" />
        <Environment resolution={256}>
          <Lightformer intensity={2.5} position={[0, 5, -6]} scale={[12, 2, 1]} color="#ffffff" />
          <Lightformer intensity={1.6} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#ff5a6e" />
          <Lightformer intensity={1.6} position={[6, 0, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#5b8cff" />
          <Lightformer intensity={1.2} position={[0, -4, 4]} scale={[10, 2, 1]} color="#e8cd93" />
        </Environment>

        <CameraRig pointer={pointer} />
        <group position={[0, -2.9, -4.5]}>
          <Ribbon color="#c9263a" offset={0} y={0.35} z={0} width={0.18} progress={progress} />
          <Ribbon color="#f4f6fb" offset={0.9} y={0} z={-0.3} width={0.16} progress={progress} />
          <Ribbon color="#1d4ea3" offset={1.8} y={-0.35} z={-0.6} width={0.18} progress={progress} />
        </group>
        <Eagle pointer={pointer} progress={progress} />
        <OrbitChips progress={progress} />
        <Dust />
      </Canvas>
    </div>
  );
}
