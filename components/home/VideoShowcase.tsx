"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play, X } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { lockScroll } from "@/lib/scroll";

const VIDEOS = [
  { id: "offer-loans", title: "What we offer", body: "Personal, business, auto and debt-consolidation options in 30 seconds." },
  { id: "credit-score-check", title: "Check your credit score", body: "A few basic details, a soft inquiry, and your score — no impact on your credit." },
  { id: "secure-verification", title: "Secure verification", body: "Field-level encryption, verified bank details and e-signed authorization." },
] as const;

type Video = (typeof VIDEOS)[number];

function VideoCard({ v, i, onOpen }: { v: Video; i: number; onOpen: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  // The <video> element is only mounted once the card is hovered/focused, so scrolling past never decodes video.
  const [preview, setPreview] = useState(false);
  const play = () => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    setPreview(true);
    const el = ref.current;
    if (el) { el.currentTime = 0; void el.play().catch(() => {}); }
  };
  const stop = () => ref.current?.pause();
  return (
    <Reveal delay={i * 0.08}>
      <button
        type="button"
        onClick={onOpen}
        onMouseEnter={play}
        onMouseLeave={stop}
        onFocus={play}
        onBlur={stop}
        className="group relative block w-full overflow-hidden rounded-3xl border border-navy-900/10 bg-white/60 text-left shadow-2xl shadow-black/40 transition-transform duration-500 hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-gold-400"
        aria-label={`Play video: ${v.title} (30 seconds)`}
      >
        <div className="relative aspect-video overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/videos/${v.id}.jpg`} alt="" loading="lazy" decoding="async" width={1280} height={720} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
          {preview && (
            <video
              ref={ref}
              src={`/videos/${v.id}.mp4`}
              muted
              playsInline
              loop
              autoPlay
              preload="auto"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-100/90 via-slate-100/10 to-transparent" />
          <span className="absolute top-4 right-4 rounded-full border border-navy-900/15 bg-white/70 px-2.5 py-1 font-mono text-xs text-silver-200 backdrop-blur">0:30</span>
          <span className="absolute right-4 bottom-4 grid h-12 w-12 place-items-center rounded-full bg-patriot-600 text-white shadow-lg shadow-patriot-600/40 transition-transform duration-300 group-hover:scale-110">
            <Play className="h-5 w-5 translate-x-0.5" fill="currentColor" />
          </span>
        </div>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-navy-900">{v.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-silver-300">{v.body}</p>
        </div>
      </button>
    </Reveal>
  );
}

export function VideoShowcase() {
  const [open, setOpen] = useState<Video | null>(null);
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open]);

  return (
    <section id="videos" className="relative scroll-mt-28 py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          <span className="eyebrow"><span className="h-px w-6 bg-gold-400" />Watch<span className="h-px w-6 bg-gold-400" /></span>
          <h2 className="text-3xl font-semibold leading-[1.1] sm:text-4xl lg:text-5xl">
            See what we offer <span className="text-gradient-brand">in 30 seconds.</span>
          </h2>
          <p className="text-base leading-relaxed text-silver-300 sm:text-lg">Three short films on our loan options, the credit score check and how your information is protected.</p>
        </Reveal>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {VIDEOS.map((v, i) => <VideoCard key={v.id} v={v} i={i} onOpen={() => setOpen(v)} />)}
        </div>
        <p className="mt-6 text-center text-xs text-silver-500">Videos use sample data and illustrative scores. Pre-qualification is not a guarantee of approval.</p>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[90] grid place-items-center bg-white/85 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal="true"
            aria-label={open.title}
          >
            <motion.div
              className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-navy-900/10 shadow-2xl"
              initial={{ scale: 0.92, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
            >
              <video src={`/videos/${open.id}.mp4`} poster={`/videos/${open.id}.jpg`} controls autoPlay playsInline className="block aspect-video w-full bg-black" />
              <button type="button" onClick={() => setOpen(null)} aria-label="Close video" autoFocus className="absolute top-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white/80 text-navy-900 hover:bg-patriot-600">
                <X className="h-5 w-5" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
