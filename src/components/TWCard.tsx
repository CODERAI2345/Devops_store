import React from "react";
import { Star, Copy, Twitter, Maximize2, ArrowUpRight } from "lucide-react";
import { extractTwitterUsername, getTwitterEmbedUrl } from "../utils";

export function TWCard({ item, onStar, onCopy, onClick }: any) {
  const embedUrl = getTwitterEmbedUrl(item.url);
  const handle = item.handle || extractTwitterUsername(item.url) || "@TwitterUser";

  return (
    <div
      className="ed-feed-card group relative flex h-[480px] flex-col overflow-hidden rounded-[1.5rem] cursor-pointer"
      onClick={onClick}
    >
      {/* Header */}
      <div
        className="flex shrink-0 items-center justify-between border-b px-4 py-3"
        style={{
          borderColor: "var(--ed-line)",
          backgroundColor: "var(--ed-tray)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <Twitter className="h-4 w-4" style={{ color: "var(--ed-ink)" }} strokeWidth={1.6} aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: "var(--ed-muted)" }}>
            X / Twitter
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStar();
            }}
            aria-label={item.starred ? "Remove star" : "Star post"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer"
            style={{
              backgroundColor: item.starred ? "var(--ed-accent)" : "transparent",
              color: item.starred ? "var(--ed-accent-ink)" : "var(--ed-muted)",
              borderColor: item.starred ? "var(--ed-accent)" : "transparent",
            }}
          >
            <Star className="h-3.5 w-3.5" fill={item.starred ? "currentColor" : "none"} strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCopy();
            }}
            aria-label="Copy link"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer"
            style={{ color: "var(--ed-muted)" }}
          >
            <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Embed or Fallback */}
      <div className="relative flex flex-1 flex-col" style={{ backgroundColor: "var(--ed-surface)" }}>
        {embedUrl ? (
          <iframe
            src={embedUrl}
            height="100%"
            width="100%"
            frameBorder="0"
            allowFullScreen
            title="Embedded post"
            className="absolute inset-0 h-full w-full bg-white"
            style={{ overflowY: "auto" }}
          />
        ) : (
          <div className="custom-scrollbar absolute inset-0 flex flex-col overflow-y-auto p-5">
            <div className="mb-3 flex items-start gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border"
                style={{
                  backgroundColor: "var(--ed-tray)",
                  borderColor: "var(--ed-line)",
                }}
              >
                <Twitter className="h-4 w-4" style={{ color: "var(--ed-ink)" }} strokeWidth={1.6} />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold" style={{ color: "var(--ed-ink)" }}>
                  {item.title || "X User"}
                </span>
                <span className="font-mono text-xs" style={{ color: "var(--ed-muted)" }}>
                  {handle}
                </span>
              </div>
            </div>

            {item.description ? (
              <p className="mb-4 whitespace-pre-wrap text-sm leading-relaxed" style={{ color: "var(--ed-ink)" }}>
                {item.description}
              </p>
            ) : (
              <p className="py-8 text-center text-sm" style={{ color: "var(--ed-muted)" }}>
                No preview text available.
              </p>
            )}

            <div
              className="mt-auto border-t pt-3 font-mono text-[11px]"
              style={{ borderColor: "var(--ed-line)", color: "var(--ed-muted)" }}
            >
              {item.date || "Just now"}
            </div>
          </div>
        )}
      </div>

      {/* Footer affordance */}
      <div
        className="flex shrink-0 items-center justify-between border-t px-4 py-2.5 text-xs"
        style={{
          borderColor: "var(--ed-line)",
          backgroundColor: "var(--ed-tray)",
          color: "var(--ed-muted)",
        }}
      >
        <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: "var(--ed-ink)" }}>
          <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          Open full post
        </span>
        <span className="inline-flex items-center gap-0.5 font-mono text-[11px] uppercase tracking-[0.1em]">
          Expand <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
