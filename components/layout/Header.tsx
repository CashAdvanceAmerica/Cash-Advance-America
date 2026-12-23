"use client";

import { lockScroll } from "@/lib/scroll";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, Lock } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { nav } from "@/lib/site";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    return () => lockScroll(false);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`mx-auto mt-3 flex max-w-7xl items-center justify-between rounded-2xl px-4 py-3 transition-all duration-500 sm:px-6 ${
          scrolled ? "glass-strong !bg-white/95 lg:!bg-white/85 mx-3 sm:mx-auto" : "border border-transparent"
        }`}
      >
        <Link href="/" aria-label="Cash Advance America home" className="min-w-0 shrink">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {nav.slice(1).map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active ? "text-navy-900" : "text-silver-300 hover:text-navy-900"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-navy-900/10"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <span className="relative">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <span className="flex items-center gap-1.5 text-xs text-silver-500">
            <Lock className="h-3.5 w-3.5 text-gold-400" aria-hidden /> Encrypted
          </span>
          <Link
            href="/apply"
            className="rounded-full bg-gradient-to-b from-patriot-500 to-patriot-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(200,16,46,0.9)] transition-transform hover:-translate-y-0.5"
          >
            Apply Now
          </Link>
        </div>

        <button
          type="button"
          className="glass rounded-xl p-2.5 text-navy-900 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="glass-strong mx-3 mt-2 rounded-2xl !bg-white/[0.97] p-3 lg:hidden"
          >
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className={`block rounded-xl px-4 py-3.5 text-base font-medium ${
                  pathname === item.href ? "bg-navy-900/10 text-navy-900" : "text-silver-300"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/apply"
              className="mt-2 block rounded-xl bg-patriot-600 px-4 py-3.5 text-center font-semibold text-white"
            >
              Apply Now
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
