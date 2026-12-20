"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SHAPES, type ShapeName, type Cloud } from "./morph-shapes";

/**
 * Fixed, full-viewport particle field that morphs into a new shape for each
 * page section marked with `data-morph="<shape>"` (and optional
 * `data-morph-side="left|right|center"`). Particles also part around the
 * pointer. Desktop/tablet only; disabled for reduced motion.
 */
const COUNT = 5200;

function makeSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function Field({ target }: { target: { shape: ShapeName; side: number; strength: number } }) {
  const clouds = useMemo(() => {
    const out = {} as Record<ShapeName, Cloud>;
    (Object.keys(SHAPES) as ShapeName[]).forEach((k) => (out[k] = SHAPES[k](COUNT)));
    return out;
  }, []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(clouds.galaxy.pos), 3));
    g.setAttribute("color", new THREE.BufferAttribute(Float32Array.from(clouds.galaxy.col), 3));
    return g;
  }, [clouds]);
  const sprite = useMemo(makeSprite, []);
  const pts = useRef<THREE.Points>(null);
  const mat = useRef<THREE.PointsMaterial>(null);
  const jitter = useMemo(() => Float32Array.from({ length: COUNT }, () => Math.random() * Math.PI * 2), []);
  const { viewport, pointer } = useThree();
  const scrollVel = useRef(0);
  const lastY = useRef(0);

  useEffect(() => () => { geo.dispose(); sprite.dispose(); }, [geo, sprite]);

  useFrame((state, dt) => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const col = geo.attributes.color as THREE.BufferAttribute;
    const P = pos.array as Float32Array;
    const C = col.array as Float32Array;
    const tgt = clouds[target.shape];
    const t = state.clock.elapsedTime;
    const y = window.scrollY;
    scrollVel.current = THREE.MathUtils.damp(scrollVel.current, Math.min(40, Math.abs(y - lastY.current)), 6, dt);
    lastY.current = y;
    const k = 1 - Math.exp(-dt * 2.6); // morph easing
    const scatter = scrollVel.current * 0.012;
    // pointer in the group's local space
    const g = pts.current!;
    const px = (pointer.x * viewport.width) / 2 - g.position.x;
    const py = (pointer.y * viewport.height) / 2 - g.position.y;
    for (let i = 0; i < COUNT; i++) {
      const j = i * 3;
      const w = jitter[i];
      let tx = tgt.pos[j] + Math.sin(t * 0.6 + w) * 0.02 + Math.cos(w * 7) * scatter;
      let ty = tgt.pos[j + 1] + Math.cos(t * 0.5 + w) * 0.02 + Math.sin(w * 5) * scatter;
      const tz = tgt.pos[j + 2];
      const dx = tx - px;
      const dy = ty - py;
      const d2 = dx * dx + dy * dy;
      if (d2 < 0.45) {
        const f = (0.45 - d2) * 0.9;
        tx += dx * f;
        ty += dy * f;
      }
      P[j] += (tx - P[j]) * k;
      P[j + 1] += (ty - P[j + 1]) * k;
      P[j + 2] += (tz - P[j + 2]) * k;
      C[j] += (tgt.col[j] - C[j]) * k;
      C[j + 1] += (tgt.col[j + 1] - C[j + 1]) * k;
      C[j + 2] += (tgt.col[j + 2] - C[j + 2]) * k;
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    const sideX = target.side * viewport.width * 0.24;
    g.position.x = THREE.MathUtils.damp(g.position.x, sideX, 2.5, dt);
    g.rotation.y = target.shape === "sphere" || target.shape === "galaxy" ? g.rotation.y + dt * 0.12 : THREE.MathUtils.damp(g.rotation.y, Math.sin(t * 0.3) * 0.25, 2, dt);
    g.rotation.x = target.shape === "galaxy" ? THREE.MathUtils.damp(g.rotation.x, 0.55, 2, dt) : THREE.MathUtils.damp(g.rotation.x, 0, 2, dt);
    if (mat.current) mat.current.opacity = THREE.MathUtils.damp(mat.current.opacity, target.strength, 3, dt);
  });

  return (
    <points ref={pts} geometry={geo}>
      <pointsMaterial ref={mat} map={sprite} size={0.068} vertexColors transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
}

export default function ParticleMorph() {
  const [enabled, setEnabled] = useState(false);
  const [target, setTarget] = useState<{ shape: ShapeName; side: number; strength: number }>({ shape: "galaxy", side: 0.5, strength: 0.5 });

  useEffect(() => {
    setEnabled(window.matchMedia("(min-width: 768px)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-morph]"));
    let last: HTMLElement | null = null;
    let raf = 0;
    // Active section = the one spanning the middle of the viewport.
    const pick = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      const el = els.find((e) => {
        const r = e.getBoundingClientRect();
        return r.top <= mid && r.bottom >= mid;
      });
      if (!el || el === last) return;
      last = el;
      const side = el.dataset.morphSide === "left" ? -1 : el.dataset.morphSide === "center" ? 0 : 1;
      setTarget({ shape: (el.dataset.morph as ShapeName) ?? "galaxy", side, strength: Number(el.dataset.morphStrength ?? 0.55) });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(pick); };
    pick();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-0">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 7.5], fov: 45 }} gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}>
        <Field target={target} />
      </Canvas>
    </div>
  );
}
