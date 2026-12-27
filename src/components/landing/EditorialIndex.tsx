import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

interface IndexRow {
  num: string;
  title: string;
  subtitle: string;
  codes: string;
  tab: string;
  emblem?: string;
}

const INDEX_ROWS: IndexRow[] = [
  {
    num: "01",
    title: "Video & Playlists",
    subtitle: "Structured YouTube series, deep-dive talks, and Shorts with automatic metadata.",
    codes: "YT · YPL · YS",
    tab: "ypl",
  },
  {
    num: "02",
    title: "IaC & Repositories",
    subtitle: "Production Terraform modules, Helm charts, GitOps templates, and open-source stacks.",
    codes: "GIT",
    tab: "git",
  },
  {
    num: "03",
    title: "Hands-on Labs & Web",
    subtitle: "Killercoda, KodeKloud, SadServers, and AWS workshops tagged by difficulty and length.",
    codes: "LAB · WEB",
    tab: "lab",
  },
  {
    num: "04",
    title: "CKA, CKS & Architecture",
    subtitle: "Outage post-mortems, certification runbooks, and real-world system design essays.",
    codes: "BLOG",
    tab: "blog",
    emblem: "/images/kubernetes-cka-color.png",
  },
  {
    num: "05",
    title: "LinkedIn Breakdowns",
    subtitle: "Engineering carousels, creator insights, and practitioner profiles saved in context.",
    codes: "LP · LI",
    tab: "lp",
  },
  {
    num: "06",
    title: "Threads & X Visuals",
    subtitle: "Multi-slide cloud topology carousels backed by auto-healing CDN image proxying.",
    codes: "TH · TW",
    tab: "th",
  },
  {
    num: "07",
    title: "Mobile Reels Feed",
    subtitle: "Visual cheat sheets on desktop and a fluid vertical swipe viewer on phones.",
    codes: "IG · IGP",
    tab: "ig",
  },
  {
    num: "08",
    title: "Hiring Directory",
    subtitle: "Curated recruiter contacts and role-tagged DevOps / SRE hiring emails.",
    codes: "EMAIL",
    tab: "email",
  },
];

export function EditorialIndex({ onOpenTab }: { onOpenTab: (tab: string) => void }) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-6">
      {/* Header */}
      <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-4">
          <p
            className="font-mono text-[11px] uppercase tracking-[0.22em]"
            style={{ color: "var(--ed-muted)" }}
          >
            Complete Catalog Index · 14 Formats
          </p>
          <h2
            className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.04em] leading-[1.02]"
            style={{ color: "var(--ed-ink)" }}
          >
            Everything indexed.{" "}
            <span className="font-serif italic font-normal tracking-[-0.01em]">
              Nothing buried.
            </span>
          </h2>
        </div>

        <p
          className="max-w-xs text-sm leading-relaxed"
          style={{ color: "var(--ed-muted)" }}
        >
          Select any discipline to step directly into its curated archive inside the live library.
        </p>
      </div>

      {/* Pure hairline architectural index — zero card boxes */}
      <div className="border-t" style={{ borderColor: "var(--ed-line)" }}>
        {INDEX_ROWS.map((row, idx) => (
          <motion.button
            key={row.num}
            type="button"
            onClick={() => onOpenTab(row.tab)}
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: 0.55,
              delay: (idx % 4) * 0.04,
              ease: [0.32, 0.72, 0, 1],
            }}
            className="ed-index-row group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-4 px-2 py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1.25fr)_7.5rem_3rem] sm:gap-6 sm:px-4 sm:py-7 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
            style={{ outlineColor: "var(--ed-signal)" }}
          >
            <span
              className="font-mono text-xs tabular-nums"
              style={{ color: "var(--ed-muted)" }}
            >
              {row.num}
            </span>

            <span className="ed-index-title flex items-center gap-3">
              {row.emblem && (
                <img
                  src={row.emblem}
                  alt=""
                  className="hidden h-7 w-7 shrink-0 object-contain sm:block"
                  loading="lazy"
                  decoding="async"
                />
              )}
              <span
                className="text-xl sm:text-2xl font-semibold tracking-[-0.03em]"
                style={{ color: "var(--ed-ink)" }}
              >
                {row.title}
              </span>
            </span>

            <span
              className="hidden sm:block text-sm leading-relaxed pr-4"
              style={{ color: "var(--ed-muted)" }}
            >
              {row.subtitle}
            </span>

            <span
              className="hidden sm:block text-right font-mono text-[11px] uppercase tracking-[0.14em]"
              style={{ color: "var(--ed-muted)" }}
            >
              {row.codes}
            </span>

            <span
              aria-hidden="true"
              className="ed-index-arrow inline-flex h-10 w-10 items-center justify-center rounded-full border"
              style={{
                borderColor: "var(--ed-line-strong)",
                color: "var(--ed-ink)",
              }}
            >
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
