"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/brand/Logo";
import { canUse3D } from "@/lib/can-use-3d";

const CtaScene = dynamic(() => import("./CtaScene"), { ssr: false, loading: () => null });

/** Mounts the 3D scene only when it nears the viewport; otherwise shows the flat emblem. */
export function CtaVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !canUse3D()) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setActive(e.isIntersecting);
        if (e.isIntersecting) setEnabled(true);
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} aria-hidden className="absolute inset-y-0 right-0 hidden w-[42%] md:block">
      {enabled ? <CtaScene active={active} /> : <BrandMark className="emblem-3d absolute right-[14%] top-1/2 w-56 -translate-y-1/2" />}
    </div>
  );
}
