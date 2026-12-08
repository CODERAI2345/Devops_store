import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from "react";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { UserProfile } from "../types";
import { isUserAdmin, logAccessEvent, logActivityEvent } from "../lib/adminAnalytics";

export interface EmailUser {
  uid: string;
  email: string;
  displayName: string;
}

export interface AuthContextType {
  email: string | null;
  user: EmailUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isEmailModalOpen: boolean;
  emailModalMessage: string | null;
  openEmailModal: (message?: string) => void;
  closeEmailModal: () => void;
  enterWithEmail: (rawEmail: string) => Promise<{ ok: boolean; error?: string }>;
  clearEmail: () => void;
  userProgress: Record<string, boolean>;
  userBookmarks: Set<string> & Record<string, boolean>;
  toggleProgress: (itemId: string | number, itemTitle?: string, category?: string) => Promise<boolean>;
  toggleBookmark: (itemId: string | number, itemTitle?: string, category?: string) => Promise<boolean>;
  isCompleted: (itemId: string | number) => boolean;
  isBookmarked: (itemId: string | number) => boolean;
}

const EMAIL_STORAGE_KEY = "devops_store_user_email_v1";
const LEGACY_PROGRESS_STORAGE_KEY = "devops_store_progress_v1";
const LEGACY_BOOKMARKS_STORAGE_KEY = "devops_store_bookmarks_v1";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeAndValidateEmail(raw: string): { valid: boolean; email: string; error?: string } {
  const email = (raw || "").trim().toLowerCase();
  if (!email) {
    return { valid: false, email: "", error: "Please enter your email ID." };
  }
  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    return { valid: false, email, error: "Please enter a valid email ID (e.g. name@domain.com)." };
  }
  return { valid: true, email };
}

/**
 * Deterministic, Firestore-safe user ID derived from a normalized email address.
 */
function emailToUid(normalizedEmail: string): string {
  let hash = 2166136261;
  for (let i = 0; i < normalizedEmail.length; i++) {
    hash ^= normalizedEmail.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, "0");
  const safeSlug = normalizedEmail
    .replace(/[^a-z0-9]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 48);
  return `email_${safeSlug}_${hex}`;
}

function deriveDisplayName(normalizedEmail: string): string {
  const local = normalizedEmail.split("@")[0] || "DevOps Member";
  const cleaned = local
    .replace(/[._-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "DevOps Member";
  return cleaned
    .split(" ")
    .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : ""))
    .join(" ")
    .slice(0, 120);
}

function progressKeyForEmail(email: string | null): string {
  return email ? `${LEGACY_PROGRESS_STORAGE_KEY}_${emailToUid(email)}` : LEGACY_PROGRESS_STORAGE_KEY;
}

function bookmarksKeyForEmail(email: string | null): string {
  return email ? `${LEGACY_BOOKMARKS_STORAGE_KEY}_${emailToUid(email)}` : LEGACY_BOOKMARKS_STORAGE_KEY;
}

function loadStoredEmail(): string | null {
  try {
    const raw = localStorage.getItem(EMAIL_STORAGE_KEY);
    if (!raw) return null;
    const check = normalizeAndValidateEmail(raw);
    return check.valid ? check.email : null;
  } catch {
    return null;
  }
}

function loadStoredProgress(email: string | null): Record<string, boolean> {
  try {
    const scopedRaw = localStorage.getItem(progressKeyForEmail(email));
    const raw = scopedRaw ?? localStorage.getItem(LEGACY_PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function loadStoredBookmarks(email: string | null): Set<string> {
  try {
    const scopedRaw = localStorage.getItem(bookmarksKeyForEmail(email));
    const raw = scopedRaw ?? localStorage.getItem(LEGACY_BOOKMARKS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [email, setEmail] = useState<string | null>(() => loadStoredEmail());
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailModalMessage, setEmailModalMessage] = useState<string | null>(null);
  const [userProgress, setUserProgress] = useState<Record<string, boolean>>(() =>
    loadStoredProgress(loadStoredEmail())
  );
  const [rawBookmarkSet, setRawBookmarkSet] = useState<Set<string>>(() =>
    loadStoredBookmarks(loadStoredEmail())
  );

  // Sync per-email bookmarks and progress whenever active email changes
  useEffect(() => {
    setUserProgress(loadStoredProgress(email));
    setRawBookmarkSet(loadStoredBookmarks(email));
  }, [email]);

  // Clean up any legacy password/adminAuth key from older builds
  useEffect(() => {
    try {
      localStorage.removeItem("adminAuth");
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const user = useMemo<EmailUser | null>(() => {
    if (!email) return null;
    return {
      uid: emailToUid(email),
      email,
      displayName: deriveDisplayName(email),
    };
  }, [email]);

  const profile = useMemo<UserProfile | null>(() => {
    if (!user) return null;
    const role: "admin" | "user" = isUserAdmin(user.email) ? "admin" : "user";
    return {
      uid: user.uid,
      email: user.email,
      name: user.displayName,
      displayName: user.displayName,
      role,
      status: "active",
      provider: "email",
      createdAt: null,
      last_login: null,
    };
  }, [user]);

  const userBookmarks = useMemo(() => {
    const bookmarkObj = new Set<string>(rawBookmarkSet) as Set<string> & Record<string, boolean>;
    rawBookmarkSet.forEach((id) => {
      bookmarkObj[id] = true;
    });
    return bookmarkObj;
  }, [rawBookmarkSet]);

  const openEmailModal = useCallback((message?: string) => {
    setEmailModalMessage(message || null);
    setIsEmailModalOpen(true);
  }, []);

  const closeEmailModal = useCallback(() => {
    setIsEmailModalOpen(false);
    setEmailModalMessage(null);
  }, []);

  const enterWithEmail = useCallback(async (rawEmail: string): Promise<{ ok: boolean; error?: string }> => {
    const check = normalizeAndValidateEmail(rawEmail);
    if (!check.valid) {
      return { ok: false, error: check.error };
    }

    const normalized = check.email;
    const uid = emailToUid(normalized);
    const displayName = deriveDisplayName(normalized);
    const role: "admin" | "user" = isUserAdmin(normalized) ? "admin" : "user";

    try {
      localStorage.setItem(EMAIL_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage quota errors
    }

    setEmail(normalized);
    setIsEmailModalOpen(false);
    setEmailModalMessage(null);

    // Non-blocking Firestore profile sync & access log
    try {
      await setDoc(
        doc(db, "user_profiles", uid),
        {
          uid,
          email: normalized,
          name: displayName,
          role,
          status: "active",
          provider: "email",
          createdAt: serverTimestamp(),
          last_login: serverTimestamp(),
        },
        { merge: true }
      );
      void logAccessEvent({
        userId: uid,
        userEmail: normalized,
        userName: displayName,
        authMethod: "email",
        status: "success",
      });
    } catch (err) {
      console.warn("Email profile sync skipped:", err);
    }

    return { ok: true };
  }, []);

  const clearEmail = useCallback(() => {
    try {
      localStorage.removeItem(EMAIL_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setEmail(null);
  }, []);

  const toggleProgress = useCallback(
    async (itemId: string | number, itemTitle?: string, category?: string) => {
      const key = String(itemId);
      let nextCompleted = false;
      setUserProgress((prev) => {
        nextCompleted = !Boolean(prev[key]);
        const updated = { ...prev };
        if (nextCompleted) {
          updated[key] = true;
        } else {
          delete updated[key];
        }
        try {
          localStorage.setItem(progressKeyForEmail(email), JSON.stringify(updated));
        } catch {
          // Ignore storage quota errors
        }
        return updated;
      });
      if (user && nextCompleted) {
        void logActivityEvent({
          userId: user.uid,
          userName: user.displayName,
          userEmail: user.email,
          eventType: "content_opened",
          resourceType: category || "resource",
          resourceId: key,
          metadata: { title: itemTitle || "", action: "completed" },
        });
      }
      return nextCompleted;
    },
    [email, user]
  );

  const toggleBookmark = useCallback(
    async (itemId: string | number, itemTitle?: string, category?: string) => {
      const key = String(itemId);
      let nextBookmarked = false;
      setRawBookmarkSet((prev) => {
        const next = new Set(prev);
        if (next.has(key)) {
          next.delete(key);
          nextBookmarked = false;
        } else {
          next.add(key);
          nextBookmarked = true;
        }
        try {
          localStorage.setItem(bookmarksKeyForEmail(email), JSON.stringify(Array.from(next)));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
      if (user && nextBookmarked) {
        void logActivityEvent({
          userId: user.uid,
          userName: user.displayName,
          userEmail: user.email,
          eventType: "content_saved",
          resourceType: category || "resource",
          resourceId: key,
          metadata: { title: itemTitle || "" },
        });
      }
      return nextBookmarked;
    },
    [email, user]
  );

  const isCompleted = useCallback(
    (itemId: string | number) => Boolean(userProgress[String(itemId)]),
    [userProgress]
  );

  const isBookmarked = useCallback(
    (itemId: string | number) => rawBookmarkSet.has(String(itemId)),
    [rawBookmarkSet]
  );

  const contextValue = useMemo<AuthContextType>(
    () => ({
      email,
      user,
      profile,
      loading: false,
      isEmailModalOpen,
      emailModalMessage,
      openEmailModal,
      closeEmailModal,
      enterWithEmail,
      clearEmail,
      userProgress,
      userBookmarks,
      toggleProgress,
      toggleBookmark,
      isCompleted,
      isBookmarked,
    }),
    [
      email,
      user,
      profile,
      isEmailModalOpen,
      emailModalMessage,
      openEmailModal,
      closeEmailModal,
      enterWithEmail,
      clearEmail,
      userProgress,
      userBookmarks,
      toggleProgress,
      toggleBookmark,
      isCompleted,
      isBookmarked,
    ]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
