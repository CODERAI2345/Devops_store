import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { Terminal } from "../DevOpsAnimations";
import { PipelineAnimation } from "../PipelineAnimation";
import { AwsLogo } from "../AwsIcons";

const RUNBOOK_COMMANDS = [
  {
    num: "01",
    cmd: "kubectl run nginx --image=nginx --dry-run=client -o yaml",
    note: "Generate clean YAML without scheduling a pod",
  },
  {
    num: "02",
    cmd: "kubectl logs <pod> -p --tail=100",
    note: "Read output from the previous crashed container",
  },
  {
    num: "03",
    cmd: "kubectl top pod -A --sort-by=memory",
    note: "Locate memory hogs across every namespace",
  },
  {
    num: "04",
    cmd: "kubectl auth can-i get secrets --as=dev-user -n prod",
    note: "Verify RBAC policies before rollout",
  },
  {
    num: "05",
    cmd: "kubectl drain <node> --ignore-daemonsets --delete-emptydir-data",
    note: "Evacuate workloads safely for maintenance",
  },
];

export function StudioRunbook() {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  const handleCopy = async (cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
    setCopiedCmd(cmd);
    setTimeout(() => {
      setCopiedCmd((curr) => (curr === cmd ? null : curr));
    }, 1800);
  };

  return (
    <section
      id="studio"
      className="ed-studio-dark relative overflow-hidden py-28 sm:py-40 scroll-mt-20"
    >
      {/* Quiet overhead studio light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 rounded-full opacity-[0.14] blur-3xl"
        style={{
          background: "radial-gradient(ellipse, rgba(94,234,212,0.7), transparent 68%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-6 space-y-28 sm:space-y-40">
        {/* Part A: Terminal & Copyable Runbook */}
        <div className="space-y-14">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
                Dark Studio · Field Runbook
              </p>
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.04em] leading-[1.02] text-white">
                Built for{" "}
                <span className="font-serif italic font-normal text-zinc-200 tracking-[-0.01em]">
                  real incidents.
                </span>
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-zinc-400">
              Select any command to copy immediately — verified diagnostics drawn straight from the library.
            </p>
          </div>

          <div className="grid items-start gap-10 lg:grid-cols-[1.08fr_1fr] lg:gap-14">
            {/* Double-Bezel Terminal Enclosure */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
              className="ed-bezel-shell shadow-[0_40px_100px_-30px_rgba(0,0,0,0.75)]"
            >
              <div className="overflow-hidden rounded-[calc(2rem-0.45rem)] bg-[#060912]">
                <Terminal />
              </div>
            </motion.div>

            {/* Hairline copyable command index */}
            <div className="border-t border-white/10">
              {RUNBOOK_COMMANDS.map((entry) => {
                const isCopied = copiedCmd === entry.cmd;
                return (
                  <button
                    key={entry.cmd}
                    type="button"
                    onClick={() => handleCopy(entry.cmd)}
                    aria-label={`Copy command: ${entry.cmd}`}
                    className="group flex w-full items-center justify-between gap-4 border-b border-white/10 px-2 py-5 text-left transition-colors duration-300 hover:bg-white/[0.03] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-300"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] text-zinc-500">
                          {entry.num}
                        </span>
                        <span className="text-xs text-zinc-400">
                          {entry.note}
                        </span>
                      </div>
                      <code className="block truncate pl-7 font-mono text-[12px] sm:text-[13px] text-zinc-100">
                        {entry.cmd}
                      </code>
                    </div>

                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                        isCopied
                          ? "border-teal-300 bg-teal-300 text-zinc-950"
                          : "border-white/15 text-zinc-400 group-hover:border-white/35 group-hover:text-white"
                      }`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {isCopied ? (
                          <motion.span
                            key="ok"
                            initial={prefersReduced ? { opacity: 1 } : { scale: 0.6, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={prefersReduced ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
                            transition={{ duration: prefersReduced ? 0 : 0.16 }}
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                          </motion.span>
                        ) : (
                          <motion.span
                            key="cp"
                            initial={prefersReduced ? { opacity: 1 } : { scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={prefersReduced ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
                            transition={{ duration: prefersReduced ? 0 : 0.16 }}
                          >
                            <Copy className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </button>
                );
              })}

              <p className="sr-only" role="status" aria-live="polite">
                {copiedCmd ? `Copied command to clipboard: ${copiedCmd}` : ""}
              </p>
            </div>
          </div>
        </div>

        {/* Part B: Reference AWS Architecture Blueprint */}
        <div id="topology" className="space-y-12 scroll-mt-24">
          <div className="mx-auto max-w-2xl text-center space-y-4">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-300">
              <AwsLogo className="h-3.5 w-5" />
              <span>Multi-AZ Blueprint</span>
            </div>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.04em] leading-[1.02] text-white">
              Topology in{" "}
              <span className="font-serif italic font-normal text-zinc-200 tracking-[-0.01em]">
                motion.
              </span>
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-zinc-400">
              Trace live packet flow from Route 53 and WAF through Application Load Balancers into private EC2, ElastiCache, RDS, and S3.
            </p>
          </div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.75, ease: [0.32, 0.72, 0, 1] }}
            className="ed-bezel-shell shadow-[0_48px_120px_-32px_rgba(0,0,0,0.85)]"
          >
            <div className="overflow-x-auto rounded-[calc(2rem-0.45rem)] bg-[#060912] p-4 sm:p-10">
              <div className="flex justify-center min-w-fit">
                <PipelineAnimation />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
