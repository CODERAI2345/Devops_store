import React, { useState, useEffect, useRef } from "react";
import { Mail, ArrowRight, X, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { LogoIcon } from "./LogoIcon";

interface EmailAccessModalProps {
  mode?: "modal" | "gate";
  onBackHome?: () => void;
  title?: string;
  subtitle?: string;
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
      ? "Change your Email ID"
      : "Enter your Email ID");

  const description =
    subtitle ||
    emailModalMessage ||
    "No password or sign-up needed. Just enter your email ID to access the full DevOps Store library and save your progress.";

  const card = (
    <div
      className="w-full max-w-md rounded-2xl border border-[#C9D6CC] bg-[#FFFFFF] p-7 sm:p-8 shadow-xl relative"
      onClick={(e) => e.stopPropagation()}
    >
      {mode === "modal" && (
        <button
          type="button"
          onClick={closeEmailModal}
          aria-label="Close email dialog"
          className="absolute top-4 right-4 p-2 rounded-lg text-[#46594F] hover:text-[#0E1F18] hover:bg-[#E4ECE5] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      <div className="flex items-center gap-3 mb-6">
        <div>
          <div className="font-display font-bold text-lg text-[#0E1F18] leading-tight">
            DevOps <span className="text-[#0B6B4A]">Store</span>
          </div>
          <div className="text-[11px] text-[#46594F]">Instant Email Access</div>
        </div>
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-[#0E1F18] tracking-tight">
        {heading}
      </h2>
      <p className="mt-2 text-xs sm:text-sm text-[#46594F] leading-relaxed">
        {description}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label
            htmlFor="devops-email-input"
            className="block text-xs font-semibold text-[#0E1F18] mb-1.5"
          >
            Email ID
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#46594F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
              placeholder="you@company.com"
              className="w-full rounded-xl bg-[#F3F6F1] border border-[#C9D6CC] pl-10 pr-4 py-3 text-sm text-[#0E1F18] placeholder-[#46594F]/70 focus:outline-none focus:border-[#0B6B4A] focus:ring-2 focus:ring-[#0B6B4A]/20 transition-all"
            />
          </div>
          {error && (
            <p className="mt-2 text-xs text-red-700 font-medium" role="alert">
              {error}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#A3F069] hover:bg-[#93e358] disabled:opacity-60 text-[#0E1F18] font-bold text-sm border border-[#0B6B4A]/20 shadow-sm transition-all cursor-pointer"
        >
          <span>{submitting ? "Continuing..." : "Continue with Email"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <p className="mt-4 text-center text-[11px] text-[#46594F]">
        Email ID only — no passwords, verification codes, or third-party logins.
      </p>

      {mode === "gate" && onBackHome && (
        <div className="mt-5 pt-4 border-t border-[#E4ECE5] text-center">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#46594F] hover:text-[#0B6B4A] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
        </div>
      )}
    </div>
  );

  if (mode === "gate") {
    return (
      <div className="min-h-screen bg-[#F3F6F1] text-[#0E1F18] flex items-center justify-center p-6 relative overflow-hidden font-sans">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(163,240,105,0.22),transparent_55%)] pointer-events-none" />
        <div className="relative z-10 w-full flex justify-center">{card}</div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[1000] bg-[#0E1F18]/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={closeEmailModal}
      role="dialog"
      aria-modal="true"
      aria-label="Enter Email ID"
    >
      {card}
    </div>
  );
};
