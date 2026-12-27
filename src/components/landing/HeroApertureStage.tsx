import React, { useRef, useState, useId } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { Activity, Container, GitBranch, Pause, Play } from "lucide-react";
import { CloudTraffic, K8sPods, Pipeline } from "../DevOpsAnimations";

type StageMode = "traffic" | "k8s" | "pipeline";

const STAGES: Array<{
  id: StageMode;
  index: string;
  label: string;
  summary: string;
  icon: React.ReactNode;
}> = [
  {
    id: "traffic",
    index: "01",
    label: "Edge Traffic",
    summary: "Active multi-AZ request routing across healthy compute nodes.",
    icon: <Activity className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />,
  },
  {
    id: "k8s",
    index: "02",
    label: "Orchestration",
    summary: "Kubernetes ReplicaSet reconciliation and pod readiness lifecycle.",
    icon: <Container className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />,
  },
  {
    id: "pipeline",
    index: "03",
    label: "Delivery",
    summary: "Deterministic build, verify, ship, and observe CI/CD pipeline.",
    icon: <GitBranch className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />,
  },
];

export function HeroApertureStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<StageMode>("traffic");
  const [paused, setPaused] = useState(false);
  const prefersReduced = useReducedMotion();
  const baseId = useId();

  // Apple-style scroll-linked aperture scale & vertical settle (GPU transform only)
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "center center"],
  });

  const scale = useTransform(scrollYProgress, [0, 1], prefersReduced ? [1, 1] : [0.9, 1]);
  const y = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [48, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.45], prefersReduced ? [1, 1] : [0.55, 1]);

  const current = STAGES.find((s) => s.id === mode) ?? STAGES[0];

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % STAGES.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + STAGES.length) % STAGES.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = STAGES.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const target = STAGES[nextIdx];
      setMode(target.id);
      document.getElementById(`${baseId}-mode-${target.id}`)?.focus();
    }
  };

  return (
    <div ref={stageRef} className="mx-auto w-full max-w-6xl px-5 sm:px-6">
      <motion.div style={{ scale, y, opacity }} className="will-change-transform">
        {/* Double-Bezel machined enclosure */}
        <div className="ed-bezel-shell shadow-[0_48px_120px_-32px_rgba(0,0,0,0.48)]">
          <div className="ed-studio-dark overflow-hidden rounded-[calc(2rem-0.45rem)] border border-white/10">
            {/* Minimal hardware top bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4 sm:px-7">
              <div
                role="tablist"
                aria-label="Live runtime simulations"
                className="flex flex-wrap items-center gap-1.5"
              >
                {STAGES.map((stage, idx) => {
                  const selected = mode === stage.id;
                  return (
                    <button
                      key={stage.id}
                      id={`${baseId}-mode-${stage.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setMode(stage.id)}
                      onKeyDown={(e) => handleKeyDown(e, idx)}
                      className={`relative flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium tracking-[-0.01em] transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 ${
                        selected ? "text-zinc-950" : "text-zinc-400 hover:text-zinc-100"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId={`${baseId}-active-pill`}
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 34 }
                          }
                          className="absolute inset-0 rounded-full bg-white"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-2">
                        <span className="font-mono text-[10px] opacity-60">{stage.index}</span>
                        {stage.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* WCAG 2.2.2 Pause / Play control for continuous auto-running animation */}
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Resume simulation" : "Pause simulation"}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-300 transition-colors hover:border-white/30 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
              >
                {paused ? (
                  <>
                    <Play className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
                    <span>Play</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
                    <span>Pause</span>
                  </>
                )}
              </button>
            </div>

            {/* Stage interior */}
            <div className="relative grid items-center gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[0.85fr_1.15fr] lg:px-14 lg:py-16">
              {/* Quiet radial studio light behind the hardware widget */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full opacity-25 blur-3xl"
                style={{
                  background: "radial-gradient(circle, rgba(94,234,212,0.55), transparent 65%)",
                }}
              />

              {/* Left editorial annotation */}
              <div className="relative z-10 space-y-5">
                <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${paused ? "bg-amber-400" : "bg-teal-300 ed-live-dot"}`}
                  />
                  <span>Interactive Studio · {current.index}</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: prefersReduced ? 0 : 0.35, ease: [0.32, 0.72, 0, 1] }}
                    className="space-y-4"
                  >
                    <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.08] text-white">
                      {current.label}
                    </h2>
                    <p className="max-w-sm text-sm sm:text-base leading-relaxed text-zinc-400">
                      {current.summary}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="pt-2 flex items-center gap-2 font-mono text-[11px] text-zinc-500">
                  {current.icon}
                  <span>Simulated live telemetry · Not static mockups</span>
                </div>
              </div>

              {/* Right simulation stage */}
              <div
                role="tabpanel"
                aria-labelledby={`${baseId}-mode-${current.id}`}
                className="relative z-10 flex min-h-[300px] items-center justify-center"
              >
                {paused ? (
                  <div className="flex w-full max-w-[420px] flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-20 text-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-teal-300">
                      {current.icon}
                    </span>
                    <p className="text-sm font-medium text-white">Simulation paused</p>
                    <button
                      type="button"
                      onClick={() => setPaused(false)}
                      className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 transition-opacity hover:opacity-90 cursor-pointer"
                    >
                      Resume live view
                    </button>
                  </div>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={mode}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -12 }}
                      transition={{ duration: prefersReduced ? 0 : 0.36, ease: [0.32, 0.72, 0, 1] }}
                      className="w-full"
                    >
                      {mode === "traffic" && <CloudTraffic />}
                      {mode === "k8s" && <K8sPods />}
                      {mode === "pipeline" && <Pipeline />}
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
