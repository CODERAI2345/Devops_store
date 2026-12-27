import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import { EmailBadge } from "../EmailBadge";

interface FloatingNavProps {
  isLight: boolean;
  isScrolled: boolean;
  onToggleTheme: () => void;
  onEnterLibrary: (tab?: string) => void;
}

const NAV_LINKS = [
  { href: "#index", label: "Index" },
  { href: "#studio", label: "Studio" },
  { href: "#topology", label: "Topology" },
];

export function FloatingNav({
  isLight,
  isScrolled,
  onToggleTheme,
  onEnterLibrary,
}: FloatingNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 sm:pt-5 pointer-events-none">
        <nav
          aria-label="Primary navigation"
          data-scrolled={isScrolled ? "true" : "false"}
          className="ed-island-nav pointer-events-auto flex w-full max-w-4xl items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2 sm:pl-5 sm:pr-2"
        >
          {/* Minimal typographic brand mark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap rounded-full py-1 pr-2 focus-visible:outline-2 focus-visible:outline-offset-4"
            style={{ color: "var(--ed-ink)", outlineColor: "var(--ed-signal)" }}
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--ed-signal)" }}
            />
            <span className="text-[13px] font-semibold tracking-[-0.02em]">
              DevOps Store
            </span>
          </a>

          {/* Center quiet anchor links */}
          <div className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[13px] font-medium transition-opacity duration-300 hover:opacity-100 opacity-65 whitespace-nowrap rounded-full px-1 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:opacity-100"
                style={{ color: "var(--ed-ink)", outlineColor: "var(--ed-signal)" }}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right action cluster */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isLight ? "Switch to obsidian dark mode" : "Switch to alabaster light mode"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-transform duration-300 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                borderColor: "var(--ed-line)",
                color: "var(--ed-ink)",
                backgroundColor: "var(--ed-tray)",
                outlineColor: "var(--ed-signal)",
              }}
            >
              {isLight ? (
                <Moon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>

            <div className="hidden lg:block">
              <EmailBadge isLight={isLight} />
            </div>

            <button
              type="button"
              onClick={() => onEnterLibrary()}
              className="ed-pill-cta hidden sm:inline-flex cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ outlineColor: "var(--ed-signal)" }}
            >
              <span className="whitespace-nowrap text-[13px]">Library</span>
              <span className="ed-pill-cta-icon w-7 h-7" aria-hidden="true">
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </span>
            </button>

            {/* Morphing 2-line hamburger (mobile) */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border md:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                borderColor: "var(--ed-line)",
                backgroundColor: "var(--ed-tray)",
                outlineColor: "var(--ed-signal)",
              }}
            >
              <span
                aria-hidden="true"
                className="absolute h-[1.5px] w-4 rounded-full transition-transform duration-400"
                style={{
                  backgroundColor: "var(--ed-ink)",
                  transitionTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)",
                  transform: menuOpen ? "rotate(45deg) translateY(0)" : "translateY(-3.5px)",
                }}
              />
              <span
                aria-hidden="true"
                className="absolute h-[1.5px] w-4 rounded-full transition-transform duration-400"
                style={{
                  backgroundColor: "var(--ed-ink)",
                  transitionTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)",
                  transform: menuOpen ? "rotate(-45deg) translateY(0)" : "translateY(3.5px)",
                }}
              />
            </button>
          </div>
        </nav>
      </header>

      {/* Screen-filling frosted overlay menu (mobile) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.35, ease: [0.32, 0.72, 0, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between px-6 pt-28 pb-10 md:hidden"
            style={{
              backgroundColor: "color-mix(in oklab, var(--ed-bg) 92%, transparent)",
              backdropFilter: "blur(32px)",
              WebkitBackdropFilter: "blur(32px)",
            }}
          >
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((link, idx) => (
                <div key={link.href} className="overflow-hidden border-b" style={{ borderColor: "var(--ed-line)" }}>
                  <motion.a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
                    transition={{
                      duration: prefersReduced ? 0 : 0.5,
                      delay: prefersReduced ? 0 : idx * 0.06,
                      ease: [0.32, 0.72, 0, 1],
                    }}
                    className="flex items-center justify-between py-5 text-3xl font-semibold tracking-[-0.03em]"
                    style={{ color: "var(--ed-ink)" }}
                  >
                    <span>{link.label}</span>
                    <span className="font-mono text-xs" style={{ color: "var(--ed-muted)" }}>
                      0{idx + 1}
                    </span>
                  </motion.a>
                </div>
              ))}
            </div>

            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.45, delay: 0.18, ease: [0.32, 0.72, 0, 1] }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between py-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--ed-muted)" }}>
                  Workspace
                </span>
                <EmailBadge isLight={isLight} />
              </div>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onEnterLibrary();
                }}
                className="ed-pill-cta w-full justify-between cursor-pointer"
              >
                <span>Open DevOps Store</span>
                <span className="ed-pill-cta-icon" aria-hidden="true">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
