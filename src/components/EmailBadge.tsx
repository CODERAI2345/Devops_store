import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, ChevronDown, LayoutDashboard } from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface EmailBadgeProps {
  isLight?: boolean;
}

export const EmailBadge: React.FC<EmailBadgeProps> = () => {
  const { user, openEmailModal } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user) {
    return (
      <button
        type="button"
        onClick={() => openEmailModal()}
        className="inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{
          backgroundColor: "var(--ed-tray)",
          borderColor: "var(--ed-line)",
          color: "var(--ed-ink)",
          outlineColor: "var(--ed-signal)",
        }}
      >
        <Mail className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
        <span>Sign in</span>
      </button>
    );
  }

  const initial = user.email.charAt(0).toUpperCase();

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex max-w-[210px] items-center gap-2 rounded-full border py-1 pl-1 pr-2.5 text-xs font-medium transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{
          backgroundColor: "var(--ed-tray)",
          borderColor: "var(--ed-line)",
          color: "var(--ed-ink)",
          outlineColor: "var(--ed-signal)",
        }}
        title={user.email}
        aria-expanded={open}
      >
        <span
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold"
          style={{
            backgroundColor: "var(--ed-accent)",
            color: "var(--ed-accent-ink)",
          }}
        >
          {initial}
        </span>
        <span className="hidden truncate sm:inline">{user.email}</span>
        <ChevronDown
          className="h-3.5 w-3.5 shrink-0 opacity-60"
          strokeWidth={1.6}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border p-1.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]"
          style={{
            backgroundColor: "var(--ed-surface)",
            borderColor: "var(--ed-line-strong)",
            color: "var(--ed-ink)",
          }}
        >
          <div
            className="mb-1 border-b px-3 py-2.5"
            style={{ borderColor: "var(--ed-line)" }}
          >
            <div className="truncate text-xs font-semibold">{user.displayName}</div>
            <div
              className="truncate font-mono text-[11px]"
              style={{ color: "var(--ed-muted)" }}
            >
              {user.email}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate("/dashboard");
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors duration-200 cursor-pointer hover:opacity-100"
            style={{
              color: "var(--ed-ink)",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--ed-tray)")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <LayoutDashboard
              className="h-3.5 w-3.5"
              style={{ color: "var(--ed-signal)" }}
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <span>My Dashboard</span>
          </button>
        </div>
      )}
    </div>
  );
};
