"use client";

import dynamic from "next/dynamic";

const ParticleMorph = dynamic(() => import("./ParticleMorph"), { ssr: false });

export function MorphLayer() {
  return <ParticleMorph />;
}
