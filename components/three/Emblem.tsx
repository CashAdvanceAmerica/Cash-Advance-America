"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { MARK_LAYERS, type MarkLayer } from "@/components/brand/mark-paths";

/** The brand shield extruded into layered 3D relief, centred on the origin (about 3.6 units tall at scale 1). */
export function Emblem({ scale = 1 }: { scale?: number }) {
  const mats = useMemo(() => {
    const m = (p: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(p);
    return {
      white: m({ color: "#f4f6fb", roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12 }),
      red: m({ color: "#d0112f", roughness: 0.26, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.18 }),
      gold: m({ color: "#f0b24a", roughness: 0.26, metalness: 0.7, clearcoat: 0.85, emissive: "#7a4a00", emissiveIntensity: 0.4 }),
      navy: m({ color: "#0a1a40", roughness: 0.4, metalness: 0.6 }),
      royal: m({ color: "#1c4da6", roughness: 0.3, metalness: 0.5, clearcoat: 1 }),
      star: m({ color: "#ffffff", roughness: 0.1, metalness: 0.2, emissive: "#ffffff", emissiveIntensity: 0.35 }),
    } satisfies Record<MarkLayer["fill"], THREE.Material>;
  }, []);

  const meshes = useMemo(() => {
    const loader = new SVGLoader();
    return MARK_LAYERS.map((layer) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${layer.d}"/></svg>`;
      const shapes = loader.parse(svg).paths.flatMap((p) => p.toShapes());
      const geo = new THREE.ExtrudeGeometry(shapes, {
        depth: 4.4,
        bevelEnabled: true,
        bevelThickness: 0.6,
        bevelSize: 0.3,
        bevelSegments: 3,
        curveSegments: 12,
      });
      return { geo, layer };
    });
  }, []);

  useEffect(() => () => {
    meshes.forEach((m) => m.geo.dispose());
    Object.values(mats).forEach((m) => m.dispose());
  }, [meshes, mats]);

  const s = 0.034 * scale;
  return (
    // SVG space is y-down; flip and centre the 120×120 viewBox.
    <group scale={[s, -s, s]} position={[-60 * s, 60 * s, -6 * s]}>
      {meshes.map(({ geo, layer }, i) => (
        <mesh key={i} geometry={geo} material={mats[layer.fill]} position={[0, 0, layer.depth * 2.2]} />
      ))}
    </group>
  );
}
