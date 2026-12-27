import React, { useState, useEffect, useRef } from "react";
import { Mail, ArrowUpRight, X, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface EmailAccessModalProps {
  mode?: "modal" | "gate";
  onBackHome?: () => void;
  title?: string;
  subtitle?: string;
}

function getSavedTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  const saved = localStorage.getItem("landing_theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export const EmailAccessModal: React.FC<EmailAccessModalProps> = ({
  mode = "modal",
  onBackHome,
  title,
  subtitle,
}) => {
  const {
    email: currentEmail,
    isEmailModalOpen,
    emailModalMessage,
    closeEmailModal,
    enterWithEmail,
  } = useAuth();

  const [emailInput, setEmailInput] = useState(currentEmail || "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [theme] = useState<"light" | "dark">(getSavedTheme);
  const inputRef = useRef<HTMLInputElement>(null);

  const isVisible = mode === "gate" ? true : isEmailModalOpen;

  useEffect(() => {
    if (isVisible) {
      setEmailInput(currentEmail || "");
      setError(null);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isVisible, currentEmail]);

  useEffect(() => {
    if (mode !== "modal" || !isEmailModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeEmailModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, isEmailModalOpen, closeEmailModal]);

  if (!isVisible) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await enterWithEmail(emailInput);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error || "Please enter a valid email ID.");
    }
  };

  const heading =
    title ||
    (currentEmail && mode === "modal"
      ? "Update your email."
      : "Enter the archive.");

  const description =
    subtitle ||
    emailModalMessage ||
    "No password or verification code required. Use your email to open the library and keep your bookmarks organized.";

  const card = (
    <div
      className="ed-bezel-shell w-full max-w-md shadow-[0_40px_100px_-30px_rgba(0,0,0,0.55)]"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="ed-bezel-core relative p-7 sm:p-9">
        {mode === "modal" && (
          <button
            type="button"
            onClick={closeEmailModal}
            aria-label="Close email dialog"
            className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer"
            style={{
              borderColor: "var(--ed-line)",
              color: "var(--ed-muted)",
              backgroundColor: "var(--ed-tray)",
            }}
          >
            <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
        )}

        <div className="mb-7 flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: "var(--ed-signal)" }}
          />
          <span className="text-sm font-semibold tracking-[-0.02em]" style={{ color: "var(--ed-ink)" }}>
            DevOps Store
          </span>
          <span
            className="font-mono text-[10px] uppercase tracking-[0.18em]"
            style={{ color: "var(--ed-muted)" }}
          >
            · Access
          </span>
        </div>

        <h2
          className="text-3xl font-semibold tracking-[-0.035em] leading-[1.08]"
          style={{ color: "var(--ed-ink)" }}
        >
          {heading}
        </h2>
        <p
          className="mt-3 text-sm leading-relaxed"
          style={{ color: "var(--ed-muted)" }}
        >
          {description}
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
          <div>
            <label
              htmlFor="devops-email-input"
              className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em]"
              style={{ color: "var(--ed-muted)" }}
            >
              Email ID
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: "var(--ed-muted)" }}
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                id="devops-email-input"
                type="email"
                name="email"
                autoComplete="email"
                maxLength={254}
                required
                value={emailInput}
                onChange={(e) => {
                  setEmailInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="you@domain.com"
                className="w-full rounded-2xl border py-3 pl-11 pr-4 text-sm outline-none transition-colors"
                style={{
                  backgroundColor: "var(--ed-tray)",
                  borderColor: error ? "#e11d48" : "var(--ed-line)",
                  color: "var(--ed-ink)",
                }}
              />
            </div>
            {error && (
              <p className="mt-2 text-xs font-medium text-rose-500" role="alert">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="ed-pill-cta w-full justify-between cursor-pointer disabled:opacity-60"
          >
            <span>{submitting ? "Opening library..." : "Continue with Email"}</span>
            <span className="ed-pill-cta-icon" aria-hidden="true">
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
            </span>
          </button>
        </form>

        <p
          className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.14em]"
          style={{ color: "var(--ed-muted)" }}
        >
          No passwords · Instant local workspace
        </p>

        {mode === "gate" && onBackHome && (
          <div
            className="mt-6 border-t pt-4 text-center"
            style={{ borderColor: "var(--ed-line)" }}
          >
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium opacity-70 transition-opacity hover:opacity-100 cursor-pointer"
              style={{ color: "var(--ed-ink)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
              <span>Back to Home</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  if (mode === "gate") {
    return (
      <div
        data-theme={theme}
        className="ed-root relative flex min-h-[100dvh] items-center justify-center overflow-hidden p-6 font-sans"
        style={{ backgroundColor: "var(--ed-bg)", color: "var(--ed-ink)" }}
      >
        <div className="ed-grain" aria-hidden="true" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[55vh] opacity-25 blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse 55% 45% at 50% 0%, rgba(94,234,212,0.3), transparent 70%)",
          }}
        />
        <div className="relative z-10 flex w-full justify-center">{card}</div>
      </div>
    );
  }

  return (
    <div
      data-theme={theme}
      className="ed-root fixed inset-0 z-[1000] flex items-center justify-center p-4"
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.65)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      onClick={closeEmailModal}
      role="dialog"
      aria-modal="true"
      aria-label="Enter Email ID"
    >
      {card}
    </div>
  );
};
