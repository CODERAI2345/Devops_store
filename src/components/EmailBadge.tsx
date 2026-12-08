import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, ChevronDown, LayoutDashboard } from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface EmailBadgeProps {
  isLight?: boolean;
}

export const EmailBadge: React.FC<EmailBadgeProps> = ({ isLight = true }) => {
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
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
          isLight
            ? "bg-[#FFFFFF] border-[#C9D6CC] text-[#0E1F18] hover:bg-[#E4ECE5] hover:border-[#0B6B4A]/40 shadow-xs"
            : "bg-[#163026] border-[#C9D6CC]/25 text-[#F3F6F1] hover:bg-[#1e3d31]"
        }`}
      >
        <Mail className={`w-3.5 h-3.5 ${isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"}`} />
        <span>Enter Email</span>
      </button>
    );
  }

  const initial = user.email.charAt(0).toUpperCase();

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer max-w-[220px] ${
          isLight
            ? "bg-[#FFFFFF] border-[#C9D6CC] text-[#0E1F18] hover:bg-[#E4ECE5] shadow-xs"
            : "bg-[#163026] border-[#C9D6CC]/25 text-[#F3F6F1] hover:bg-[#1e3d31]"
        }`}
        title={user.email}
      >
        <span className="w-6 h-6 rounded-full bg-[#0B6B4A] text-[#FFFFFF] font-bold text-[11px] flex items-center justify-center shrink-0">
          {initial}
        </span>
        <span className="truncate hidden sm:inline">{user.email}</span>
        <ChevronDown className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`} />
      </button>

      {open && (
        <div
          className={`absolute right-0 mt-2 w-64 rounded-2xl border shadow-xl p-2 z-50 ${
            isLight
              ? "bg-[#FFFFFF] border-[#C9D6CC] text-[#0E1F18]"
              : "bg-[#0E1F18] border-[#C9D6CC]/25 text-[#F3F6F1]"
          }`}
        >
          <div className={`px-3 py-2.5 border-b mb-1.5 ${isLight ? "border-[#E4ECE5]" : "border-white/10"}`}>
            <div className="text-xs font-semibold truncate">{user.displayName}</div>
            <div className={`text-[11px] font-mono truncate ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>
              {user.email}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate("/dashboard");
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
              isLight ? "hover:bg-[#E4ECE5] text-[#0E1F18]" : "hover:bg-white/10 text-[#F3F6F1]"
            }`}
          >
            <LayoutDashboard className={`w-3.5 h-3.5 ${isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"}`} />
            <span>My Dashboard</span>
          </button>
        </div>
      )}
    </div>
  );
};
