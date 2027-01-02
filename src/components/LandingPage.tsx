import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, ArrowUpRight, Instagram, Linkedin, Mail, Pause, Play } from "lucide-react";
import { FloatingNav } from "./landing/FloatingNav";
import { HeroApertureStage } from "./landing/HeroApertureStage";
import { EditorialIndex } from "./landing/EditorialIndex";
import { StudioRunbook } from "./landing/StudioRunbook";
import { CosmicParallaxBg } from "./ui/parallax-cosmic-background";

const HERO_ITALIC_PHRASES = [
  "in one place.",
  "for engineers.",
  "without the noise.",
  "ready to deploy.",
];

export function WordScrollFade({
  words = HERO_ITALIC_PHRASES,
  duration = 2800,
  className = "",
}: {
  words?: string[];
  duration?: number;
  className?: string;
  isLight?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, duration);
    return () => clearInterval(id);
  }, [words.length, duration, prefersReduced]);

  if (prefersReduced) {
    return (
      <span className={`font-serif italic font-normal ${className}`}>
        {words[0]}
      </span>
    );
  }

  return (
    <span className={`relative inline-block overflow-hidden align-bottom ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={words[index]}
          initial={{ opacity: 0, y: "55%" }}
          animate={{ opacity: 1, y: "0%" }}
          exit={{ opacity: 0, y: "-55%" }}
          transition={{ duration: 0.52, ease: [0.32, 0.72, 0, 1] }}
          className="inline-block font-serif italic font-normal tracking-[-0.01em]"
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function getInitialTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  const saved = localStorage.getItem("landing_theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export default function LandingPage({
  setView,
  onSelectTab,
}: {
  setView: (v: string) => void;
  onSelectTab?: (tab: string) => void;
}) {
  const [theme, setTheme] = useState<"light" | "dark">(getInitialTheme);
  const [manualTheme, setManualTheme] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const saved = localStorage.getItem("landing_theme");
    return saved === "light" || saved === "dark";
  });
  const [isScrolled, setIsScrolled] = useState(false);
  const [cosmicPaused, setCosmicPaused] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterState, setNewsletterState] = useState<{ msg: string; err?: boolean } | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const isLight = theme === "light";

  // Follow OS prefers-color-scheme unless user manually toggled
  useEffect(() => {
    if (typeof window === "undefined" || manualTheme) return;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = (e: MediaQueryListEvent) => setTheme(e.matches ? "light" : "dark");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [manualTheme]);

  // Passive scroll listener ONLY for boolean header flag & non-supporting scroll-progress fallback
  useEffect(() => {
    const supportsNative =
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline", "scroll()") &&
      CSS.supports("animation-range", "0% 100%");

    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setIsScrolled((prev) => {
        const next = y > 32;
        return prev === next ? prev : next;
      });
      if (!supportsNative && progressRef.current) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        progressRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    setManualTheme(true);
    try {
      localStorage.setItem("landing_theme", next);
    } catch {
      // Ignore storage errors
    }
  };

  const handleEnterLibrary = (targetTab = "") => {
    if (targetTab && onSelectTab) {
      onSelectTab(targetTab);
    }
    setView("feed");
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterState({ msg: "Enter a valid email address.", err: true });
      return;
    }
    setNewsletterState({ msg: "Subscribed to occasional drops.", err: false });
    setNewsletterEmail("");
  };

  return (
    <div
      data-theme={theme}
      className="ed-root relative min-h-screen overflow-x-clip transition-colors duration-500"
      style={{ backgroundColor: "var(--ed-bg)", color: "var(--ed-ink)" }}
    >
      {/* Tactile fixed grain overlay */}
      <div className="ed-grain" aria-hidden="true" />

      {/* Ultra-fine scroll progress hairline */}
      <div ref={progressRef} className="ed-scroll-progress" aria-hidden="true" />

      {/* Detached Floating Fluid Island Navigation */}
      <FloatingNav
        isLight={isLight}
        isScrolled={isScrolled}
        onToggleTheme={toggleTheme}
        onEnterLibrary={handleEnterLibrary}
      />

      <main id="top">
        {/* ================= ACT I: MONUMENTAL COSMIC HERO ================= */}
        <section className="ed-studio-dark relative min-h-[100dvh]">
          <CosmicParallaxBg
            showDefaultText={false}
            loop={true}
            paused={cosmicPaused}
            className="justify-between pt-32 pb-16 sm:pt-40 sm:pb-20"
          >
            <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-5 sm:px-6 text-center">
              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.32, 0.72, 0, 1] }}
                className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-zinc-200 backdrop-blur-md"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-teal-300 ed-live-dot"
                />
                <span>DevOps Store · Open Archive</span>
              </motion.p>

              <motion.h1
                initial={prefersReduced ? false : { opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.08, ease: [0.32, 0.72, 0, 1] }}
                className="font-semibold tracking-[-0.045em] leading-[0.98] text-white"
                style={{
                  fontSize: "clamp(2.9rem, 8.2vw, 7.2rem)",
                }}
              >
                <span className="block">Resource Hub.</span>
                <span className="mt-1 block text-white">
                  All DevOps resources <WordScrollFade words={HERO_ITALIC_PHRASES} />
                </span>
              </motion.h1>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.18, ease: [0.32, 0.72, 0, 1] }}
                className="mt-8 max-w-lg text-base sm:text-lg leading-relaxed text-zinc-300"
              >
                All DevOps resources in one place — curated courses, GitHub IaC, hands-on labs, threads, and hiring leads for engineers who build.
              </motion.p>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.28, ease: [0.32, 0.72, 0, 1] }}
                className="mt-11 flex flex-wrap items-center justify-center gap-5"
              >
                <button
                  type="button"
                  onClick={() => handleEnterLibrary()}
                  className="ed-pill-cta cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300"
                >
                  <span>Enter the Library</span>
                  <span className="ed-pill-cta-icon" aria-hidden="true">
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                </button>

                <a
                  href="#index"
                  className="group inline-flex items-center gap-2 text-sm font-medium text-white/80 transition-opacity duration-300 hover:text-white rounded-full px-2 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300"
                >
                  <span>Explore archive</span>
                  <ArrowDown
                    className="h-3.5 w-3.5 transition-transform duration-400 group-hover:translate-y-0.5"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </a>
              </motion.div>
            </div>

            {/* Minimal specification ticker strip + starfield Pause/Play control */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.42, ease: [0.32, 0.72, 0, 1] }}
              className="relative mx-auto mt-16 flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-white/15 px-5 pt-6 sm:px-6 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-300"
            >
              <span>14 Curated Types</span>
              <span className="hidden sm:inline">Zero Ads · Open Access</span>
              <span>Real-Time Cloud Sync</span>
              <button
                type="button"
                onClick={() => setCosmicPaused((p) => !p)}
                aria-label={cosmicPaused ? "Resume starfield animation" : "Pause starfield animation"}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-200 transition-colors hover:border-white/40 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
              >
                {cosmicPaused ? (
                  <>
                    <Play className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
                    <span>Play sky</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
                    <span>Pause sky</span>
                  </>
                )}
              </button>
            </motion.div>
          </CosmicParallaxBg>
        </section>

        {/* ================= SCROLL APERTURE HARDWARE STAGE ================= */}
        <section className="py-12 sm:py-24">
          <HeroApertureStage />
        </section>

        {/* ================= ACT II: SWISS EDITORIAL INDEX ================= */}
        <section id="index" className="py-24 sm:py-36 scroll-mt-20">
          <EditorialIndex onOpenTab={(tab) => handleEnterLibrary(tab)} />
        </section>

        {/* ================= ACT IV: DARK STUDIO RUNBOOK & TOPOLOGY ================= */}
        <StudioRunbook />

        {/* ================= ACT V: MONUMENTAL SIGN-OFF ================= */}
        <section className="relative py-32 sm:py-44">
          <div className="mx-auto max-w-5xl px-5 sm:px-6 text-center space-y-10">
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
              className="font-mono text-[11px] uppercase tracking-[0.24em]"
              style={{ color: "var(--ed-muted)" }}
            >
              Free Forever · Community Curated
            </motion.p>

            <motion.h2
              initial={prefersReduced ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
              className="font-semibold tracking-[-0.045em] leading-[0.98]"
              style={{
                fontSize: "clamp(3rem, 8.5vw, 7rem)",
                color: "var(--ed-ink)",
              }}
            >
              <span className="block">Less noise.</span>
              <span className="block font-serif italic font-normal tracking-[-0.01em]">
                More shipping.
              </span>
            </motion.h2>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.32, 0.72, 0, 1] }}
              className="flex flex-wrap items-center justify-center gap-6 pt-2"
            >
              <button
                type="button"
                onClick={() => handleEnterLibrary()}
                className="ed-pill-cta cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
                style={{ outlineColor: "var(--ed-signal)" }}
              >
                <span>Open DevOps Store</span>
                <span className="ed-pill-cta-icon" aria-hidden="true">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </span>
              </button>

              <a
                href="https://forms.gle/9K951bFHCiGWfTMQA"
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm font-medium opacity-70 transition-opacity duration-300 hover:opacity-100 rounded-full px-2 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:opacity-100"
                style={{ color: "var(--ed-ink)", outlineColor: "var(--ed-signal)" }}
              >
                <span>Submit a resource</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-400 group-hover:translate-x-1"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </a>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ================= WHISPER-QUIET ARCHITECTURAL FOOTER ================= */}
      <footer
        className="border-t py-16 sm:py-20"
        style={{
          borderColor: "var(--ed-line)",
          backgroundColor: "var(--ed-bg)",
        }}
      >
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Brand */}
          <div className="space-y-5">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: "var(--ed-signal)" }}
              />
              <span className="text-sm font-semibold tracking-[-0.02em]" style={{ color: "var(--ed-ink)" }}>
                DevOps Store
              </span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed" style={{ color: "var(--ed-muted)" }}>
              A calm, curated engineering archive for cloud architects, SREs, and builders.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                {
                  href: "https://www.linkedin.com/in/mahidhara-kailash-850611144/",
                  label: "LinkedIn",
                  icon: <Linkedin className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                },
                {
                  href: "https://www.instagram.com/devops_learnings/",
                  label: "Instagram",
                  icon: <Instagram className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                },
                {
                  href: "mailto:suryakailash.mahidhara@gmail.com",
                  label: "Email",
                  icon: <Mail className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target={social.href.startsWith("http") ? "_blank" : undefined}
                  rel={social.href.startsWith("http") ? "noreferrer" : undefined}
                  aria-label={social.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 hover:scale-105"
                  style={{
                    borderColor: "var(--ed-line)",
                    color: "var(--ed-muted)",
                  }}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Archive links */}
          <div className="space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: "var(--ed-muted)" }}>
              Archive
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "YouTube & Playlists", tab: "ypl" },
                { label: "GitHub Repositories", tab: "git" },
                { label: "Hands-on Labs", tab: "lab" },
                { label: "Architecture Guides", tab: "blog" },
                { label: "Hiring Contacts", tab: "email" },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => handleEnterLibrary(item.tab)}
                    className="opacity-70 transition-opacity duration-300 hover:opacity-100 cursor-pointer"
                    style={{ color: "var(--ed-ink)" }}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Page sections */}
          <div className="space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: "var(--ed-muted)" }}>
              Overview
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "Catalog Index", href: "#index" },
                { label: "Field Runbook", href: "#studio" },
                { label: "AWS Topology", href: "#topology" },
              ].map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="opacity-70 transition-opacity duration-300 hover:opacity-100"
                    style={{ color: "var(--ed-ink)" }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Minimal hairline newsletter */}
          <div className="space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: "var(--ed-muted)" }}>
              Dispatches
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ed-muted)" }}>
              Occasional notes when notable guides and labs land.
            </p>
            <form onSubmit={handleNewsletter} className="space-y-2" noValidate>
              <div
                className="flex items-center border-b pb-2 transition-colors focus-within:border-current"
                style={{ borderColor: "var(--ed-line-strong)", color: "var(--ed-ink)" }}
              >
                <input
                  type="email"
                  aria-label="Email address for updates"
                  placeholder="you@domain.com"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterState) setNewsletterState(null);
                  }}
                  className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:opacity-45"
                  style={{ color: "var(--ed-ink)" }}
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-transform duration-300 hover:scale-105 cursor-pointer"
                  style={{
                    borderColor: "var(--ed-line-strong)",
                    color: "var(--ed-ink)",
                  }}
                >
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
              {newsletterState && (
                <p
                  role={newsletterState.err ? "alert" : "status"}
                  className="text-xs font-medium"
                  style={{ color: newsletterState.err ? "#e11d48" : "var(--ed-signal)" }}
                >
                  {newsletterState.msg}
                </p>
              )}
            </form>
          </div>
        </div>

        <div
          className="mx-auto mt-14 flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t px-5 pt-6 sm:px-6 font-mono text-[11px] uppercase tracking-[0.16em]"
          style={{ borderColor: "var(--ed-line)", color: "var(--ed-muted)" }}
        >
          <span>© 2026 DevOps Store</span>
          <span>Obsidian × Alabaster Edition</span>
        </div>
      </footer>
    </div>
  );
}
