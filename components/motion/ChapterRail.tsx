"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { scrollToTarget } from "@/lib/scroll";

/** Fixed right-edge tick rail showing the current chapter (sections with data-chapter). */
export function ChapterRail() {
  const [chapters, setChapters] = useState<{ el: HTMLElement; label: string }[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
    setChapters(els.map((el) => ({ el, label: el.dataset.chapter! })));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(els.indexOf(e.target as HTMLElement))),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  if (!chapters.length) return null;
  return (
    <nav aria-label="Page sections" className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 xl:block">
      <ul className="flex flex-col items-end gap-2.5">
        {chapters.map((c, i) => (
          <li key={c.label}>
            <button
              type="button"
              onClick={() => scrollToTarget(c.el, -80)}
              className="group flex items-center gap-3"
              aria-current={i === active ? "true" : undefined}
            >
              <span className={`font-mono text-[10px] uppercase tracking-[0.2em] transition-all duration-500 ${i === active ? "text-gold-300 opacity-100" : "translate-x-2 text-silver-500 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`}>
                {String(i + 1).padStart(2, "0")} — {c.label}
              </span>
              <motion.span
                className="block h-px"
                animate={{ width: i === active ? 28 : 12, backgroundColor: i === active ? "#e9a63a" : "rgba(233,237,245,0.3)" }}
                transition={{ type: "spring", stiffness: 300, damping: 26 }}
              />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
