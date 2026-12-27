import { PipelineAnimation } from "./components/PipelineAnimation";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, Suspense, lazy, useCallback } from "react";
import {
  Search,
  Check,
  X,
  Star,
  Loader2,
  Settings,
  Trash2,
  ExternalLink,
  ArrowLeft,
  Upload,
  LogOut,
  Download,
  Link as LinkIcon, BarChart,
  Armchair,
  PlayCircle,
  Linkedin,
  FileText,
  Mail,
  User,
  LayoutGrid,
  Menu,
  Sparkles,
  Twitter,
  Database,
  Youtube,
  Github,
  Globe2,
  Instagram,
  Plus,
  Cloud,
  Terminal,
  Eye,
  EyeOff,
  ListVideo,
  Layers,
  Edit2,
  Lock,
  Bookmark,
  CheckCircle2,
  Film,
  Sun,
  Moon,
} from "lucide-react";
import { YTCard, YPLCard, YSCard, LICard, LPCard, BlogCard, EmailCard, TWCard, GitCard, IGCard, THCard, WebCard, LabCard } from "./components/Cards";
import { Modal } from "./components/Modal";
import { InstagramModal } from "./components/InstagramModal";
import { ThreadsModal } from "./components/ThreadsModal";
import { ReelsVideoFeedModal } from "./components/ReelsVideoFeedModal";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { useCentralHub } from "./hooks/useCentralHub";
import { useAuth } from "./context/AuthContext";
import { EmailAccessModal } from "./components/EmailAccessModal";
import { EmailBadge } from "./components/EmailBadge";
import { UserDashboard } from "./components/UserDashboard";
import AdminLayout from "./components/admin/AdminLayout";
import { isUserAdmin } from "./lib/adminAnalytics";
import { analyticsEvents } from "./lib/posthog";
import { ItemType, HubItem } from "./types";
// Removed gemini import
import { parseSlug, classifyUrl, isThreadsUrl, isInstagramUrl, isInstagramReelUrl, ytId, ytPlaylistId, getPlaylistThumbnail, extractEmailDetails, guessCategoryFromUrl, extractTopicFromLinkedInUrl, extractLinkedInAuthor, extractTwitterUsername, extractInstagramShortcode, extractThreadsShortcode, extractThreadsAuthor } from "./utils";
import { logAnalyticsEvent } from "./analytics";

const JOB_ROLES = [
  "Cloud",
  "Backend",
  "Frontend",
  "Fullstack",
  "Mobile Dev",
  "DevOps",
  "Data Science",
  "Data Engineering",
  "UI/UX Design",
  "Product Management",
  "QA / Testing",
  "Security",
  "HR / Recruiting",
  "Sales / Marketing",
  "Other"
];

import { BrowserRouter, Routes, Route, useNavigate, useLocation, Navigate } from "react-router-dom";
const LandingPage = lazy(() => import('./components/LandingPage'));

interface FeedCardItemProps {
  item: any;
  tab: ItemType;
  onStar: (tab: ItemType, id: number | string) => void;
  onDelete: (tab: ItemType, id: number | string) => void;
  onCopy: (tab: ItemType, item: any) => void;
  onClick: (item: any) => void;
  onEnrich?: (tab: ItemType, id: number | string) => void;
  showToast: (msg: string, err?: boolean) => void;
  isGlobalSearch?: boolean;
}

const FEED_NAV_GROUPS: Array<{ label: string; tabs: Array<{ id: ItemType; name: string }> }> = [
  {
    label: "Video",
    tabs: [
      { id: "yt", name: "YouTube" },
      { id: "ypl", name: "Playlists" },
      { id: "ys", name: "Shorts" },
    ],
  },
  {
    label: "Engineering",
    tabs: [
      { id: "git", name: "GitHub" },
      { id: "lab", name: "Hands-on Labs" },
      { id: "web", name: "Websites" },
      { id: "blog", name: "Blogs" },
    ],
  },
  {
    label: "Social",
    tabs: [
      { id: "lp", name: "LinkedIn Posts" },
      { id: "tw", name: "X / Twitter" },
      { id: "th", name: "Threads" },
      { id: "ig", name: "Instagram Reels" },
      { id: "igp", name: "Instagram Posts" },
    ],
  },
  {
    label: "Career",
    tabs: [{ id: "email", name: "Hiring Contacts" }],
  },
];

const GLOBAL_SECTION_META: Record<string, { name: string; icon: string; color: string }> = {
  yt: { name: "YouTube", icon: "▶", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  ypl: { name: "Playlist", icon: "▤", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  ys: { name: "Shorts", icon: "⚡", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  lp: { name: "LinkedIn Post", icon: "in", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  li: { name: "LinkedIn Member", icon: "●", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  tw: { name: "X / Twitter", icon: "𝕏", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  ig: { name: "Instagram Reel", icon: "◎", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  igp: { name: "Instagram Post", icon: "▢", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  th: { name: "Threads", icon: "@", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  blog: { name: "Blog Article", icon: "¶", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  email: { name: "Hiring Contact", icon: "✉", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  git: { name: "GitHub Repo", icon: "⌘", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  web: { name: "Web Resource", icon: "◈", color: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]" },
  lab: { name: "Hands-on Lab", icon: "△", color: "bg-[var(--ed-tray)] text-[var(--ed-signal)] border-[var(--ed-line-strong)]" },
};

const FeedCardItem = React.memo(function FeedCardItem({
  item,
  tab,
  onStar,
  onDelete,
  onCopy,
  onClick,
  onEnrich,
  showToast,
  isGlobalSearch,
}: FeedCardItemProps) {
  const actualTab = (item.type || tab) as ItemType;
  const { isCompleted, isBookmarked, toggleProgress, toggleBookmark } = useAuth();
  const completed = isCompleted(item.id);
  const bookmarked = isBookmarked(item.id);

  const handleStar = useCallback(() => onStar(actualTab, item.id), [onStar, actualTab, item.id]);
  const handleDelete = useCallback(() => onDelete(actualTab, item.id), [onDelete, actualTab, item.id]);
  const handleCopy = useCallback(() => onCopy(actualTab, item), [onCopy, actualTab, item]);
  const handleClick = useCallback(() => {
    onClick(item);
  }, [onClick, item]);
  const handleEnrich = onEnrich ? useCallback(() => onEnrich(actualTab, item.id), [onEnrich, actualTab, item.id]) : undefined;

  const renderCardBody = () => {
    switch (actualTab) {
      case "yt":
        return <YTCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} onEnrich={handleEnrich} />;
      case "ypl":
        return <YPLCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} onEnrich={handleEnrich} />;
      case "ys":
        return <YSCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} onEnrich={handleEnrich} />;
      case "lp":
        return <LPCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} onEnrich={handleEnrich} />;
      case "li":
        return <LICard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} onEnrich={handleEnrich} />;
      case "blog":
        return <BlogCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} />;
      case "email":
        return <EmailCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} />;
      case "tw":
        return <TWCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} onEnrich={handleEnrich} showToast={showToast} />;
      case "th":
        return <THCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} />;
      case "ig":
      case "igp":
        return <IGCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} />;
      case "git":
        return <GitCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} />;
      case "web":
        return <WebCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} />;
      case "lab":
        return <LabCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} />;
      default:
        return <LPCard key={item.id} item={item} onStar={handleStar} onCopy={handleCopy} onClick={handleClick} onDelete={handleDelete} onEnrich={handleEnrich} />;
    }
  };

  const meta = GLOBAL_SECTION_META[actualTab] || { name: actualTab, icon: "•", color: "bg-[#E4ECE5] text-[#0E1F18] border-[#C9D6CC]" };

  return (
    <div className="flex flex-col h-full group/card relative">
      <div className="mb-2.5 flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          {isGlobalSearch && (
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-[0.12em] border ${meta.color}`}>
              <span>{meta.icon}</span>
              <span>{meta.name}</span>
            </span>
          )}
          {item.isProtected && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-[0.14em] bg-[var(--ed-tray)] text-[var(--ed-signal)] border border-[var(--ed-line-strong)]">
              <Lock className="w-2.5 h-2.5" strokeWidth={1.6} /> Premium
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleProgress(item.id, item.title, actualTab);
            }}
            title={completed ? "Marked as Completed" : "Mark as Completed"}
            className={`p-1.5 rounded-full border transition-all cursor-pointer ${
              completed
                ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] border-[var(--ed-accent)]"
                : "bg-transparent text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-tray)] border-[var(--ed-line)]"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleBookmark(item.id, item.title, actualTab);
            }}
            title={bookmarked ? "Remove Bookmark" : "Save Bookmark"}
            className={`p-1.5 rounded-full border transition-all cursor-pointer ${
              bookmarked
                ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] border-[var(--ed-accent)]"
                : "bg-transparent text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-tray)] border-[var(--ed-line)]"
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? "fill-current" : ""}`} strokeWidth={1.6} />
          </button>

          {item.date && (
            <span className="text-[10px] text-[var(--ed-muted)] font-mono ml-1 hidden sm:inline tabular-nums">
              {item.date}
            </span>
          )}
        </div>
      </div>
      <div className="flex-1 relative">
        {renderCardBody()}
      </div>
    </div>
  );
});

function MainApp() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, openEmailModal } = useAuth();
  const [feedTheme, setFeedTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "dark";
    const saved = localStorage.getItem("landing_theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  });
  const isFeedLight = feedTheme === "light";
  const toggleFeedTheme = useCallback(() => {
    setFeedTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("landing_theme", next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);
  const view = location.pathname.startsWith("/admin") 
    ? "admin" 
    : location.pathname === "/dashboard" 
    ? "dashboard" 
    : location.pathname === "/feed" 
    ? "feed" 
    : "landing";
  const setView = (v: string) => navigate(v === "landing" ? "/" : v === "admin" ? "/admin" : v === "dashboard" ? "/dashboard" : `/${v}`);

  useEffect(() => {
    if (view === "feed" && typeof window !== "undefined") {
      const saved = localStorage.getItem("landing_theme");
      if ((saved === "light" || saved === "dark") && saved !== feedTheme) {
        setFeedTheme(saved);
      }
    }
  }, [view]);

  const {
    db,
    currentTab,
    setCurrentTab,
    searchQuery,
    setSearchQuery,
    searchDate,
    setSearchDate,
    showStarredOnly,
    setShowStarredOnly,
    isInitialLoading,
    addItem,
    deleteItem,
    toggleStar,
    updateItem,
    toastMsg,
    showToast,
  } = useCentralHub();

  // Page view tracking for PostHog Product Analytics
  useEffect(() => {
    analyticsEvents.pageView(location.pathname, { tab: currentTab });
  }, [location.pathname, currentTab]);

  const [selectedItem, setSelectedItem] = useState<HubItem | null>(null);
  const [modalDefaultEditing, setModalDefaultEditing] = useState(false);
  const [isReelsFeedOpen, setIsReelsFeedOpen] = useState(false);
  const [reelsFeedInitialId, setReelsFeedInitialId] = useState<number | string | null>(null);

  // Insta reel type feature is ONLY applicable in mobile version, never website/desktop version
  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== "undefined" && window.innerWidth >= 768 && isReelsFeedOpen) {
        setIsReelsFeedOpen(false);
        setReelsFeedInitialId(null);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isReelsFeedOpen]);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [selectedLPTag, setSelectedLPTag] = useState("");
  const [selectedLabTag, setSelectedLabTag] = useState("");
  const [selectedWebTag, setSelectedWebTag] = useState("");
  const [selectedIGTag, setSelectedIGTag] = useState("");
  const [searchSectionFilter, setSearchSectionFilter] = useState<string>("all");
  const [addInput, setAddInput] = useState("");
  const [linkInput, setLinkInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [adminTab, setAdminTab] = useState<ItemType>("yt");
  const [adminSearchQuery, setAdminSearchQuery] = useState("");
  const [manualProfile, setManualProfile] = useState({ image: "", url: "" });
  const [manualScreenshot, setManualScreenshot] = useState({
    image: "",
    imageUrl: "",
    url: "",
    company: "",
    profileName: "",
    description: "",
  });
  const [manualBlog, setManualBlog] = useState({
    title: "",
    url: "",
    platform: "",
    description: "",
    thumbnail: "",
  });
  const [manualEmail, setManualEmail] = useState({
    company: "",
    email: "",
    logo: "",
    notes: "",
    role: "",
  });
  const [isBulkEmail, setIsBulkEmail] = useState(false);
  const [bulkEmailText, setBulkEmailText] = useState("");
  const [bulkRole, setBulkRole] = useState("");

  // Email-based admin check (no passwords or secret keys)
  const isEffectiveAdmin = Boolean(
    profile?.role === "admin" ||
    (user?.email && isUserAdmin(user.email, profile?.role))
  );
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  // Escape key handler for admin quick add modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showAdminModal) {
        setShowAdminModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showAdminModal]);

  // Lock body scroll when quick add modal is open
  useEffect(() => {
    if (showAdminModal) {
      const orig = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = orig;
      };
    }
  }, [showAdminModal]);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    }
  };

  // Password-based login/logout removed; users identify via email ID only.

  const handleExport = async () => {
    const allData = [
      ...db.yt.map((item) => ({ Category: "YouTube", ...item })),
      ...db.ys.map((item) => ({ Category: "Shorts", ...item })),
      ...db.li.map((item) => ({ Category: "LinkedIn Profile", ...item })),
      ...db.lp.map((item) => ({ Category: "LinkedIn Post", ...item })),
      ...db.blog.map((item) => ({ Category: "Blog", ...item })),
      ...db.email.map((item) => ({ Category: "Email", ...item })),
    ];

    if (allData.length === 0) {
      showToast("No data to export", true);
      return;
    }

    try {
      const XLSX = await import("xlsx");
      const worksheet = XLSX.utils.json_to_sheet(allData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
      XLSX.writeFile(workbook, "CentralHub_Export.xlsx");
      showToast("Data exported successfully!");
    } catch (err) {
      console.error("Export failed", err);
      showToast("Export failed", true);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 400;
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scaleSize;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          const resizedBase64 = canvas.toDataURL("image/jpeg", 0.6);
          setManualScreenshot((prev) => ({ ...prev, image: resizedBase64 }));
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScreenshotSubmit = async () => {
    if (!manualScreenshot.url) {
      showToast("LinkedIn URL is required", true);
      return;
    }
    if (adminTab === "li" && !manualScreenshot.imageUrl) {
      showToast("Image URL is required for profiles", true);
      return;
    }
    setLoading(true);
    try {
      const id = Date.now() + Math.random();
      const date = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

      let item: any = {
        id,
        type: adminTab,
        date,
        ts: id,
        starred: false,
        url: String(manualScreenshot.url).substring(0, 1990),
        thumbnail: manualScreenshot.imageUrl || "",
        description: manualScreenshot.description || "",
        tags: [],
        company: manualScreenshot.company || "",
      };

      if (adminTab === "lp") {
        item.heading = manualScreenshot.profileName || guessCategoryFromUrl(manualScreenshot.url) || extractTopicFromLinkedInUrl(manualScreenshot.url) || "";
        item.title = "LinkedIn Post";
        item.author = extractLinkedInAuthor(manualScreenshot.url) || "LinkedIn Post";
      } else {
        item.title = manualScreenshot.profileName || manualScreenshot.url;
        item.author = "Professional";
      }

      await addItem(adminTab as ItemType, item);
      showToast(
        `${adminTab === "lp" ? "Post" : "Profile"} added successfully!`,
      );
      setManualScreenshot({ image: "", imageUrl: "", url: "", company: "", profileName: "", description: "" });
    } catch (e) {
      console.error(e);
      showToast("Failed to save data", true);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchBlogDetails = async () => {
    if (!manualBlog.url) {
      showToast("Please enter a URL first", true);
      return;
    }
    setLoading(true);
    showToast("Fetching blog details...");
    try {
      const res = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(manualBlog.url)}`);
      const d = await res.json();
      setManualBlog(prev => ({
        ...prev,
        title: d.data?.title || prev.title,
        platform: d.data?.publisher || prev.platform,
        description: d.data?.description || prev.description,
        thumbnail: d.data?.image?.url || d.data?.logo?.url || `https://image.thum.io/get/width/1200/crop/675/${manualBlog.url}`
      }));
      showToast("Details fetched!");
    } catch (err) {
      setManualBlog(prev => ({
        ...prev,
        thumbnail: prev.thumbnail || `https://image.thum.io/get/width/1200/crop/675/${manualBlog.url}`
      }));
      showToast("Could not fetch details, used fallback image.", true);
    } finally {
      setLoading(false);
    }
  };

  const handleManualBlogSubmit = async () => {
    if (!manualBlog.title || !manualBlog.url) {
      showToast("Title and URL are required", true);
      return;
    }
    setLoading(true);
    try {
      const id = Date.now() + Math.random();
      const date = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

      await addItem("blog", {
        id,
        type: "blog",
        date,
        ts: id,
        starred: false,
        title: manualBlog.title,
        url: manualBlog.url,
        platform: manualBlog.platform,
        description: manualBlog.description,
        thumbnail: manualBlog.thumbnail,
        author: "",
        tags: [],
      } as any);

      showToast("Blog added successfully!");
      setManualBlog({
        title: "",
        url: "",
        platform: "",
        description: "",
        thumbnail: "",
      });
    } catch (e) {
      console.error(e);
      showToast("Failed to save blog", true);
    } finally {
      setLoading(false);
    }
  };

  const handleManualEmailSubmit = async () => {
    if (!manualEmail.company || !manualEmail.email) {
      showToast("Company and Email are required", true);
      return;
    }
    setLoading(true);
    try {
      const id = Date.now() + Math.random();
      const date = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

      await addItem(adminTab as ItemType, {
        id,
        type: adminTab,
        date,
        ts: id,
        starred: false,
        title: manualEmail.company,
        url: `mailto:${manualEmail.email}`,
        email: manualEmail.email,
        company: manualEmail.company,
        description: manualEmail.notes,
        thumbnail: "",
        role: manualEmail.role,
        author: "",
        tags: [],
      } as any);

      showToast("Email added successfully!");
      setManualEmail({
        company: "",
        email: "",
        logo: "",
        notes: "",
        role: "",
      });
    } catch (e) {
      console.error(e);
      showToast("Failed to save email", true);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkEmailSubmit = async () => {
    if (!bulkEmailText.trim()) {
      showToast("Please enter some emails", true);
      return;
    }
    setLoading(true);
    try {
      const lines = bulkEmailText.split("\n").map(l => l.trim()).filter(Boolean);
      let count = 0;
      
      const date = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

      for (const line of lines) {
        let company = "";
        let email = line;
        let thumbnail = "";
        
        if (line.includes(",")) {
          const parts = line.split(",");
          company = parts[0].trim();
          email = parts[parts.length - 1].trim();
          const details = extractEmailDetails(email);
          if (!company) company = details.company || (email.split("@")[0] || email);
        } else {
          email = line;
          const details = extractEmailDetails(email);
          company = details.company || (email.split("@")[0] || email);
        }

        const id = Date.now() + Math.random();
        await addItem(adminTab as ItemType, {
          id,
          type: adminTab,
          date,
          ts: id,
          starred: false,
          title: company,
          url: `mailto:${email}`,
          email: email,
          company: company,
          role: bulkRole,
          description: "",
          thumbnail: thumbnail,
          author: "",
          tags: [],
        } as any);
        count++;
      }
      showToast(`Added ${count} emails successfully!`);
      setBulkEmailText("");
      setBulkRole("");
      setIsBulkEmail(false);
    } catch (e) {
      console.error(e);
      showToast("Failed to save bulk emails", true);
    } finally {
      setLoading(false);
    }
  };

  const handleAutoFillDetails = async () => {
    if (adminTab !== "email" ) return;
    const items = db[adminTab];
    let count = 0;
    
    setLoading(true);
    try {
      for (const item of items) {
        if (item.email) {
          const details = extractEmailDetails(item.email);
          let updates: any = {};
          if (!item.company && details.company) updates.company = details.company;
          if (!item.title && details.company) updates.title = details.company;
          
          if (Object.keys(updates).length > 0) {
            await updateItem(adminTab, item.id, updates);
            count++;
          }
        }
      }
      if (count > 0) {
        showToast(`Auto-filled details for ${count} contacts.`);
      } else {
        showToast(`All contacts already have details or couldn't be auto-filled.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddLink = async () => {
    let url = addInput.trim();
    if (!url) {
      showToast("Please enter a link", true);
      return;
    }

    if (!/^https?:\/\//i.test(url) && !/^mailto:/i.test(url)) {
      url = "https://" + url;
    }

    setLoading(true);
    let t: ItemType;
    if (view === "admin") {
      t = adminTab;
      if (adminTab === "yt" && (url.includes("playlist?list=") || url.includes("/playlist/"))) {
        t = "ypl";
      } else if (adminTab === "yt" && url.includes("/shorts/")) {
        t = "ys";
      }
    } else {
      const activeTab = currentTab;
      if (activeTab === "ypl" || url.includes("playlist?list=") || url.includes("/playlist/") || ((url.includes("youtube.com") || url.includes("youtu.be")) && url.includes("list="))) {
        t = "ypl";
      } else if (isThreadsUrl(url)) {
        t = "th";
      } else if (isInstagramUrl(url)) {
        if (activeTab === "ig") {
          t = "ig";
        } else if (isInstagramReelUrl(url)) {
          t = "ig";
        } else if (activeTab === "igp") {
          t = "igp";
        } else {
          const detected = classifyUrl(url);
          t = (detected === "igp" ? "igp" : "ig") as ItemType;
        }
      } else {
        const detected = classifyUrl(url);
        if (detected && detected !== "web") {
          t = detected as ItemType;
        } else if (activeTab === "blog" || activeTab === "lab" || activeTab === "web") {
          t = activeTab;
        } else {
          t = (detected || activeTab || "web") as ItemType;
        }
      }
    }
    showToast("Fetching metadata...");

    try {
      let meta: any = {
        url,
        title:
          t === "yt" ? "YouTube Video" : t === "ys" ? "YouTube Short" : t === "ypl" ? "YouTube Playlist" : "Link",
        author: "",
      };

      if (t === "yt" || t === "ys") {
        const vid = ytId(url);
        if (vid) {
          const res = await fetch(
            `https://noembed.com/embed?url=${encodeURIComponent(url)}`,
          );
          const d = await res.json();
          meta = {
            ...meta,
            title: d.title || (t === "ys" ? "YouTube Short" : "YouTube Video"),
            author: d.author_name || "",
            thumbnail: `https://img.youtube.com/vi/${vid}/mqdefault.jpg`,
            vid,
          };
        } else {
          meta.title = url;
        }
      } else if (t === "ypl") {
        const pid = ytPlaylistId(url);
        const vid = ytId(url);
        try {
          const res = await fetch(
            `/api/youtube-meta?url=${encodeURIComponent(url)}&force=true`,
          );
          const json = await res.json();
          if (json.success && json.data) {
            const resolvedThumb =
              json.data.thumbnail && !json.data.thumbnail.includes("placeholder")
                ? json.data.thumbnail
                : json.data.vid
                ? `https://img.youtube.com/vi/${json.data.vid}/hqdefault.jpg`
                : vid
                ? `https://img.youtube.com/vi/${vid}/hqdefault.jpg`
                : getPlaylistThumbnail({ url, title: json.data.title || "YouTube Playlist", pid: json.data.pid || pid || "" });

            meta = {
              ...meta,
              title: json.data.title || "YouTube Playlist",
              author: json.data.author || "",
              thumbnail: resolvedThumb,
              pid: json.data.pid || pid || "",
              vid: json.data.vid || vid || "",
              count: json.data.count || json.data.videoList?.length || 0,
              videoList: json.data.videoList || [],
              progressStatus: "not_started",
            };
          } else {
            const fallbackThumb = vid
              ? `https://img.youtube.com/vi/${vid}/hqdefault.jpg`
              : getPlaylistThumbnail({ url, title: "YouTube Playlist", pid: pid || "" });
            meta = {
              ...meta,
              title: "YouTube Playlist",
              thumbnail: fallbackThumb,
              pid: pid || "",
              vid: vid || "",
              count: 0,
              progressStatus: "not_started",
            };
          }
        } catch (err) {
          const fallbackThumb = vid
            ? `https://img.youtube.com/vi/${vid}/hqdefault.jpg`
            : getPlaylistThumbnail({ url, title: "YouTube Playlist", pid: pid || "" });
          meta = {
            ...meta,
            title: "YouTube Playlist",
            thumbnail: fallbackThumb,
            pid: pid || "",
            vid: vid || "",
            count: 0,
            progressStatus: "not_started",
          };
        }
      } else if (t === "blog") {
        try {
          const res = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`);
          const d = await res.json();
          meta = {
            ...meta,
            title: d.data?.title || url,
            platform: d.data?.publisher || "",
            description: d.data?.description || "",
            thumbnail: d.data?.image?.url || d.data?.logo?.url || `https://image.thum.io/get/width/1200/crop/675/${url}`,
            tags: [],
            author: d.data?.author || "",
          };
        } catch (err) {
          meta = {
            ...meta,
            title: url,
            platform: "",
            description: "",
            tags: [],
            author: "",
          };
        }
      } else if (t === "tw") {
        try {
          const res = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`);
          const d = await res.json();
          const textContent = d.data?.description || d.data?.title || "";
          const handle = extractTwitterUsername(url) || d.data?.author || "@TwitterUser";
          const heading = guessCategoryFromUrl(url) || guessCategoryFromUrl(textContent) || "";
          meta = {
            ...meta,
            title: d.data?.title || textContent || "Twitter/X Post",
            author: d.data?.author || handle,
            handle: handle,
            heading: heading,
            description: d.data?.description || "",
            thumbnail: d.data?.image?.url || "",
            tags: heading ? [heading.toLowerCase()] : [],
          };
        } catch (err) {
          const handle = extractTwitterUsername(url) || "@TwitterUser";
          const heading = guessCategoryFromUrl(url) || "";
          meta = {
            ...meta,
            title: "Twitter/X Post",
            author: handle,
            handle: handle,
            heading: heading,
            description: "",
            thumbnail: "",
            tags: heading ? [heading.toLowerCase()] : [],
          };
        }
      } else if (t === "th") {
        const fallbackShortcode = extractThreadsShortcode(url) || "";
        const fallbackAuthor = extractThreadsAuthor(url) || "Threads User";

        let fetchedData: any = null;
        // 1. Try our high-fidelity server endpoint first
        try {
          const apiRes = await fetch(`/api/threads-meta?url=${encodeURIComponent(url)}`);
          if (apiRes.ok) {
            const apiJson = await apiRes.json();
            if (apiJson.success && apiJson.data) {
              fetchedData = apiJson.data;
            }
          }
        } catch (err) {
          console.warn("Server threads extraction failed, falling back", err);
        }

        // 2. If server endpoint didn't return data, fallback to Microlink
        if (!fetchedData) {
          try {
            const res = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`);
            const d = await res.json();
            if (d.data) {
              fetchedData = {
                title: d.data.title || "Threads Post",
                author: d.data.author || fallbackAuthor,
                description: d.data.description || "",
                thumbnail: d.data.image?.url || "",
                images: d.data.image?.url ? [d.data.image.url] : [],
                shortcode: fallbackShortcode,
                canonicalUrl: url,
              };
            }
          } catch (e) {
            console.warn("Microlink fallback failed", e);
          }
        }

        const shortcode = fetchedData?.shortcode || fallbackShortcode;
        const author = fetchedData?.author || fallbackAuthor;
        const rawTitle = fetchedData?.title || "Threads Post";
        const title = (rawTitle.includes("Log in") || rawTitle === "Threads")
          ? (author && author !== "Threads User" ? `${author} on Threads` : "Threads Post")
          : rawTitle;
        const description = fetchedData?.description && !fetchedData.description.includes("Join Threads")
          ? fetchedData.description
          : "";
        const thumbnail = fetchedData?.thumbnail || "";
        const imagesList = Array.isArray(fetchedData?.images) ? fetchedData.images : (thumbnail ? [thumbnail] : []);
        const mediaList = Array.isArray(fetchedData?.media) && fetchedData.media.length > 0
          ? fetchedData.media
          : (thumbnail ? [{ url: thumbnail, type: "image", alt: title }] : []);

        const heading = guessCategoryFromUrl(url) || guessCategoryFromUrl(description) || (author ? author.replace(/^@/, "") : "AWS & Cloud");

        meta = {
          ...meta,
          title,
          author,
          heading,
          description: description || "Threads Post",
          thumbnail,
          shortcode,
          images: imagesList.length > 0 ? imagesList : undefined,
          videoUrl: fetchedData?.videoUrl || undefined,
          media: mediaList.length > 0 ? mediaList : undefined,
          tags: heading ? [heading.toLowerCase()] : [],
        };
      } else if (t === "ig" || t === "igp") {
        const shortcode = extractInstagramShortcode(url) || "";
        try {
          const res = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`);
          const d = await res.json();
          const defaultTitle = t === "ig" ? "Instagram Reel" : "Instagram Post";
          meta = {
            ...meta,
            title: d.data?.title || defaultTitle,
            author: d.data?.author || "Instagram",
            description: d.data?.description || (t === "ig" ? "Embedded Instagram Reel" : "Embedded Instagram Content"),
            thumbnail: d.data?.image?.url || "",
            shortcode,
            tags: [],
          };
        } catch (e) {
          meta = {
            ...meta,
            title: t === "ig" ? "Instagram Reel" : "Instagram Post",
            author: "Instagram",
            description: t === "ig" ? "Embedded Instagram Reel" : "Embedded Instagram Content",
            thumbnail: "",
            shortcode,
            tags: [],
          };
        }
      } else if (t === "lp" || t === "li") {
        try {
          const res = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`);
          const d = await res.json();
          const pageTitle = d.data?.title || "";
          const desc = d.data?.description || "";
          
          if (t === "li") {
            // LinkedIn Profile Scraper
            let name = d.data?.author || "";
            let role = "";
            let company = "";
            
            if (pageTitle) {
              const cleanTitle = pageTitle.replace(/\s*\|\s*LinkedIn/i, "").trim();
              const parts = cleanTitle.split(/\s*-\s*/);
              if (parts.length > 0 && !name) {
                name = parts[0];
              }
              if (parts.length > 1) {
                role = parts[1];
              }
              if (parts.length > 2) {
                company = parts[2];
              }
            }
            
            if (!name) {
              name = extractLinkedInAuthor(url) || "LinkedIn Member";
            }
            
            meta = {
              ...meta,
              title: name,
              author: name,
              description: desc || `LinkedIn Profile of ${name}`,
              thumbnail: d.data?.image?.url || d.data?.logo?.url || "",
              company: company || "",
              role: role || "",
              location: d.data?.location || "",
            };
          } else {
            // LinkedIn Post Scraper
            const textContent = desc || pageTitle || "";
            const author = d.data?.author || extractLinkedInAuthor(url) || "LinkedIn Creator";
            const heading = guessCategoryFromUrl(url) || guessCategoryFromUrl(textContent) || "";
            meta = {
              ...meta,
              title: pageTitle || textContent || "LinkedIn Post",
              author: author,
              description: desc || "",
              thumbnail: d.data?.image?.url || d.data?.logo?.url || "",
              heading: heading,
              company: d.data?.publisher || "",
              tags: heading ? [heading.toLowerCase()] : [],
            };
          }
        } catch (err) {
          if (t === "li") {
            const name = extractLinkedInAuthor(url) || "LinkedIn Member";
            meta = {
              ...meta,
              title: name,
              author: name,
              description: "LinkedIn Profile",
              thumbnail: "",
              company: "",
              role: "",
              location: "",
            };
          } else {
            const author = extractLinkedInAuthor(url) || "LinkedIn Creator";
            const heading = guessCategoryFromUrl(url) || "";
            meta = {
              ...meta,
              title: "LinkedIn Post",
              author: author,
              description: "",
              thumbnail: "",
              heading: heading,
              tags: heading ? [heading.toLowerCase()] : [],
            };
          }
        }
      } else if (t === "git") {
        try {
          const m = url.match(/github\.com\/([^/]+)\/([^/?#]+)/i);
          if (m) {
            const owner = m[1];
            const repo = m[2];
            const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
            if (!res.ok) throw new Error("Failed to fetch GitHub API");
            const d = await res.json();
            meta = {
              ...meta,
              title: d.full_name || `${owner}/${repo}`,
              author: owner,
              description: d.description || "",
              thumbnail: d.owner?.avatar_url || "",
              stars: d.stargazers_count || 0,
              forks: d.forks_count || 0,
              language: d.language || "",
              topics: d.topics || [],
            };
          } else {
             throw new Error("Not a GitHub repo");
          }
        } catch (err) {
          meta = {
            ...meta,
            title: url,
            author: "",
            description: "",
            thumbnail: "",
            stars: 0,
            forks: 0,
            language: "",
            topics: [],
          };
        }
      } else if (t === "web" || t === "lab") {
        try {
          const res = await fetch(`/api/scrape-meta?url=${encodeURIComponent(url)}&type=${t}`);
          const d = await res.json();
          if (d.success && d.data) {
            meta = {
              ...meta,
              url: d.data.canonicalUrl || url,
              title: d.data.title || url,
              author: d.data.author || "",
              description: d.data.description || "",
              thumbnail: d.data.thumbnail || "",
              favicon: d.data.favicon || "",
              platform: d.data.platform || (t === "lab" ? "Hands-on Lab" : "Web Resource"),
              domain: d.data.domain || "",
              tags: d.data.tags || [],
              difficulty: d.data.difficulty || "Hands-on",
              duration: d.data.duration || "Self-paced",
            };
          } else {
            throw new Error("Scrape failed");
          }
        } catch (err) {
          let fallbackDomain = "";
          try { fallbackDomain = new URL(url).hostname.replace(/^www\./i, ""); } catch(e) {}
          meta = {
            ...meta,
            title: fallbackDomain || url,
            author: "",
            description: "",
            thumbnail: "",
            favicon: fallbackDomain ? `https://s2.googleusercontent.com/s2/favicons?domain=${fallbackDomain}&sz=128` : "",
            platform: fallbackDomain ? fallbackDomain.charAt(0).toUpperCase() + fallbackDomain.slice(1) : (t === "lab" ? "Hands-on Lab" : "Web Resource"),
            domain: fallbackDomain,
            tags: t === "lab" ? ["Hands-on", "Lab"] : ["Documentation", "Web"],
            difficulty: "Hands-on",
            duration: "Self-paced",
          };
        }
      } else {
        meta = {
          ...meta,
          title: url.substring(0, 490),
          author: "",
          description: "",
          tags: [],
          company: "",
          location: "",
          role: "",
        };
      }

      const id = Date.now() + Math.random();
      const date = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

      const item: any = {
        id,
        type: t,
        url: meta.url || url,
        date,
        ts: id,
        title: meta.title || url,
        author: meta.author || "",
        thumbnail: meta.thumbnail || "",
        description: meta.description || "",
        tags: meta.tags || [],
        starred: false,
        company: meta.company || "",
        location: meta.location || "",
        role: meta.role || "",
        platform: meta.platform || "",
        handle: meta.handle || "",
        heading: meta.heading || "",
      };
      if (t === "yt" || t === "ys") item.vid = meta.vid || ytId(url) || "";
      if (t === "ypl") {
        item.pid = meta.pid || ytPlaylistId(url) || "";
        item.vid = meta.vid || ytId(url) || "";
        item.count = meta.count || 0;
        if (meta.videoList && Array.isArray(meta.videoList)) {
          item.videoList = meta.videoList;
        }
        item.progressStatus = meta.progressStatus || "not_started";
        if (!item.thumbnail || item.thumbnail.includes("placeholder")) {
          item.thumbnail = getPlaylistThumbnail(item);
        }
      }
      if (t === "git") {
        item.stars = meta.stars ?? 0;
        item.forks = meta.forks ?? 0;
        item.language = meta.language ?? "";
        item.topics = meta.topics ?? [];
      }

      if (t === "lab") {
        item.difficulty = meta.difficulty || "Hands-on";
        item.duration = meta.duration || "Self-paced";
        item.platform = meta.platform || "Hands-on Lab";
        item.favicon = meta.favicon || "";
      }
      if (t === "web") {
        item.domain = meta.domain || "";
        item.favicon = meta.favicon || "";
        item.platform = meta.platform || "Web Resource";
      }

      if (t === "ig" || t === "igp") item.shortcode = meta.shortcode || "";
      if (t === "th") {
        item.shortcode = meta.shortcode || "";
        if (meta.media) item.media = meta.media;
        if (meta.images) item.images = meta.images;
        if (meta.videoUrl) item.videoUrl = meta.videoUrl;
      }
      await addItem(t as ItemType, item);
      showToast("Link added successfully!");
      setAddInput("");
      setShowAdminModal(false);
      if (view !== "admin") {
        setCurrentTab(t as ItemType);
      } else {
        setAdminTab(t as ItemType);
      }
      if (t === "ig" || t === "igp" || t === "th") {
        setModalDefaultEditing(true);
        setSelectedItem(item);
      }
    } catch (e) {
      console.error(e);
      const id = Date.now() + Math.random();
      const date = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      const fallbackPid = t === "ypl" ? ytPlaylistId(url) || "" : "";
      const fallbackVid = t === "yt" || t === "ys" || t === "ypl" ? ytId(url) || "" : "";
      const fallbackThumb = t === "ypl" ? getPlaylistThumbnail({ url, title: "YouTube Playlist", pid: fallbackPid, vid: fallbackVid }) : (fallbackVid ? `https://img.youtube.com/vi/${fallbackVid}/mqdefault.jpg` : "");

      try {
        await addItem(t as ItemType, {
          id,
          type: t,
          url,
          date,
          ts: id,
          title: t === "th" ? (extractThreadsAuthor(url) ? `${extractThreadsAuthor(url)} on Threads` : "Threads Post") : t === "ypl" ? "YouTube Playlist" : url,
          author: t === "th" ? extractThreadsAuthor(url) : "",
          thumbnail: fallbackThumb,
          description: "",
          tags: [],
          starred: false,
          vid: fallbackVid,
          pid: fallbackPid,
          count: 0,
          progressStatus: "not_started",
          shortcode: (t === "ig" || t === "igp") ? extractInstagramShortcode(url) || null : t === "th" ? extractThreadsShortcode(url) || null : null,
        } as any);
        showToast("Added link!");
        setAddInput("");
        setShowAdminModal(false);
        if (view !== "admin") {
          setCurrentTab(t as ItemType);
        } else {
          setAdminTab(t as ItemType);
        }
      } catch (addErr) {
        console.error("Failed to add fallback item:", addErr);
        showToast("Failed to add link", true);
      }
    }
    setLoading(false);
  };

  const handleEnrich = async (type: ItemType, id: number | string) => {
      showToast("Enrichment is disabled", true);
  };

  const deferredSearchQuery = React.useDeferredValue(searchQuery);

  const handleStarItem = useCallback(
    (tab: ItemType, id: number | string) => {
      if (!user) {
        openEmailModal("Enter your email ID to star and save items.");
        return;
      }
      toggleStar(tab, id);
      showToast("Toggled favorite!");
    },
    [user, openEmailModal, toggleStar, showToast]
  );

  const handleDeleteItem = useCallback(
    (tab: ItemType, id: number | string) => {
      deleteItem(tab, id);
    },
    [deleteItem]
  );

  const handleCopyItem = useCallback(
    (tab: ItemType, item: any) => {
      if (tab === "li" && item.title && item.title !== "LinkedIn Member" && !item.title.startsWith("http")) {
        let copyText = item.title;
        if (item.company) {
          copyText += ` - ${item.company}`;
        }
        navigator.clipboard.writeText(copyText);
        showToast("Profile details copied!");
        return;
      }
      navigator.clipboard.writeText(item.url || "");
      showToast("Link copied!");
    },
    [showToast]
  );

  const handleSelectItem = useCallback((item: any) => {
    setModalDefaultEditing(false);
    if (!item) {
      setSelectedItem(null);
      return;
    }

    if (!user) {
      openEmailModal("Enter your email ID to view full resource details.");
      return;
    }
    const resolvedType = item.type || currentTab || "lab";
    setSelectedItem({ ...item, type: resolvedType });
  }, [currentTab, user, openEmailModal]);

  const handleEnrichItem = useCallback(
    (tab: ItemType, id: number | string) => {
      handleEnrich(tab, id);
    },
    []
  );

  const renderFeed = (tabToRender: ItemType) => {
    if (isInitialLoading) {
      return (
        <div className="py-32 flex flex-col items-center justify-center" style={{ color: "var(--ed-muted)" }}>
          <Loader2 className="w-6 h-6 animate-spin mb-4" style={{ color: "var(--ed-signal)" }} />
          <p className="font-mono text-xs uppercase tracking-[0.18em]">Syncing archive...</p>
        </div>
      );
    }

    const q = deferredSearchQuery.toLowerCase().trim();

    // ==========================================
    // GLOBAL SEARCH MODE (searches across all 13 sections)
    // ==========================================
    if (q) {
      const ALL_SECTIONS: ItemType[] = [
        "yt", "ypl", "ys", "lp", "tw", "ig", "igp", "th", "blog", "email", "git", "web", "lab"
      ];

      const countsBySection: Record<string, number> = {};
      const resultsBySection: Record<string, any[]> = {};
      let allResults: any[] = [];

      ALL_SECTIONS.forEach((sec) => {
        const secItems = (db[sec] || []).map((x: any) => ({ ...x, type: x.type || sec }));
        let filtered = secItems;

        if (showStarredOnly) {
          filtered = filtered.filter((x: any) => x.starred);
        }

        if (searchDate) {
          filtered = filtered.filter((x: any) => {
            if (!x.ts) return false;
            const d = new Date(x.ts);
            const yyyy = d.getFullYear();
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const dd = String(d.getDate()).padStart(2, '0');
            return `${yyyy}-${mm}-${dd}` === searchDate;
          });
        }

        filtered = filtered.filter((x: any) => {
          const searchableFields = [
            x.title,
            x.author,
            x.description,
            x.company,
            x.role,
            x.url,
            x.heading,
            x.date,
            x.platform,
            x.handle,
            x.location,
            x.postType,
            x.difficulty,
            x.duration,
            x.domain,
          ];
          if (Array.isArray(x.topics)) searchableFields.push(...x.topics);
          if (Array.isArray(x.tags)) searchableFields.push(...x.tags);
          if (Array.isArray(x.skills)) searchableFields.push(...x.skills);

          return searchableFields.some(
            (s) => s && typeof s === 'string' && s.toLowerCase().includes(q)
          );
        });

        countsBySection[sec] = filtered.length;
        resultsBySection[sec] = filtered;
        allResults.push(...filtered);
      });

      const totalMatches = allResults.length;
      const displayItems = searchSectionFilter === "all"
        ? allResults
        : (resultsBySection[searchSectionFilter] || []);

      if (totalMatches === 0) {
        return (
          <div className="text-center py-28 border border-dashed rounded-[1.75rem] flex flex-col items-center px-6" style={{ borderColor: "var(--ed-line-strong)", backgroundColor: "var(--ed-surface)", color: "var(--ed-ink)" }}>
            <Search className="w-10 h-10 mx-auto mb-5 opacity-40" strokeWidth={1.35} />
            <h3 className="text-xl font-semibold tracking-[-0.02em] mb-2">No matching items found</h3>
            <p className="text-sm mb-6 max-w-md" style={{ color: "var(--ed-muted)" }}>
              We searched across all 13 sections for "<span className="font-semibold" style={{ color: "var(--ed-ink)" }}>{searchQuery}</span>" but found no matches.
            </p>
            <button 
              onClick={() => {
                setSearchQuery("");
                setSearchSectionFilter("all");
              }}
              className="px-6 py-2.5 font-semibold transition-opacity hover:opacity-90 rounded-full text-xs uppercase tracking-[0.12em] font-mono cursor-pointer"
              style={{ backgroundColor: "var(--ed-accent)", color: "var(--ed-accent-ink)" }}
            >
              Clear Search
            </button>
          </div>
        );
      }

      return (
        <div className="space-y-6 animate-fade-in">
          {/* Section filter pills for global search */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            <span className="text-[11px] font-mono uppercase tracking-[0.16em] shrink-0 mr-1" style={{ color: "var(--ed-muted)" }}>
              Section
            </span>
            <button
              onClick={() => setSearchSectionFilter("all")}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border cursor-pointer"
              style={{
                backgroundColor: searchSectionFilter === "all" ? "var(--ed-accent)" : "transparent",
                color: searchSectionFilter === "all" ? "var(--ed-accent-ink)" : "var(--ed-muted)",
                borderColor: searchSectionFilter === "all" ? "var(--ed-accent)" : "var(--ed-line)",
              }}
            >
              All ({totalMatches})
            </button>
            {ALL_SECTIONS.map((sec) => {
              const count = countsBySection[sec] || 0;
              if (count === 0) return null;
              const meta = GLOBAL_SECTION_META[sec] || { name: sec, icon: "•" };
              const isSelected = searchSectionFilter === sec;
              return (
                <button
                  key={sec}
                  onClick={() => setSearchSectionFilter(isSelected ? "all" : sec)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 border cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? "var(--ed-accent)" : "transparent",
                    color: isSelected ? "var(--ed-accent-ink)" : "var(--ed-muted)",
                    borderColor: isSelected ? "var(--ed-accent)" : "var(--ed-line)",
                  }}
                >
                  <span>{meta.icon}</span>
                  <span>{meta.name}</span>
                  <span className="opacity-70 text-[10px] font-mono tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 animate-fade-in-up">
            {displayItems.map((item: any) => (
              <FeedCardItem
                key={`${item.type || tabToRender}-${item.id}`}
                item={item}
                tab={item.type || tabToRender}
                onStar={handleStarItem}
                onDelete={handleDeleteItem}
                onCopy={handleCopyItem}
                onClick={handleSelectItem}
                onEnrich={item.type === "lp" || item.type === "li" ? handleEnrichItem : undefined}
                showToast={showToast}
                isGlobalSearch={true}
              />
            ))}
          </div>
        </div>
      );
    }

    let items = db[tabToRender] || [];

    if (showStarredOnly) {
      items = items.filter((x) => x.starred) as any;
    }

    if (tabToRender === "lp" && selectedLPTag) {
      const tagLower = selectedLPTag.toLowerCase();
      items = items.filter((x: any) => x.heading?.toLowerCase().includes(tagLower) || x.title?.toLowerCase().includes(tagLower)) as any;
    }

    if (tabToRender === "lab" && selectedLabTag) {
      const tagLower = selectedLabTag.toLowerCase();
      items = items.filter((x: any) => {
        const tagMatch = Array.isArray(x.tags) && x.tags.some((t: string) => t.toLowerCase() === tagLower);
        const platMatch = x.platform?.toLowerCase().includes(tagLower);
        const diffMatch = x.difficulty?.toLowerCase().includes(tagLower);
        const titleMatch = x.title?.toLowerCase().includes(tagLower);
        return tagMatch || platMatch || diffMatch || titleMatch;
      }) as any;
    }

    if (tabToRender === "web" && selectedWebTag) {
      const tagLower = selectedWebTag.toLowerCase();
      items = items.filter((x: any) => {
        const tagMatch = Array.isArray(x.tags) && x.tags.some((t: string) => t.toLowerCase() === tagLower);
        const platMatch = x.platform?.toLowerCase().includes(tagLower);
        const titleMatch = x.title?.toLowerCase().includes(tagLower);
        const domainMatch = x.domain?.toLowerCase().includes(tagLower);
        return tagMatch || platMatch || titleMatch || domainMatch;
      }) as any;
    }

    if ((tabToRender === "ig" || tabToRender === "igp") && selectedIGTag) {
      const tagLower = selectedIGTag.toLowerCase();
      items = items.filter((x: any) => {
        const tagMatch = Array.isArray(x.tags) && x.tags.some((t: string) => t.toLowerCase().includes(tagLower));
        const headingMatch = x.heading?.toLowerCase().includes(tagLower);
        const titleMatch = x.title?.toLowerCase().includes(tagLower);
        return tagMatch || headingMatch || titleMatch;
      }) as any;
    }

    if (searchDate) {
      items = items.filter((x) => {
        if (!x.ts) return false;
        const d = new Date(x.ts);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}` === searchDate;
      }) as any;
    }

    if (q) {
      items = items.filter((x) => {
        const searchableFields = [
          x.title,
          x.author,
          x.description,
          (x as any).company,
          (x as any).role,
          x.url,
          (x as any).heading,
          x.date,
          (x as any).platform,
          (x as any).handle,
          (x as any).location,
          (x as any).postType,
          (x as any).difficulty,
          (x as any).duration,
          (x as any).domain,
        ];
        
        if (Array.isArray((x as any).topics)) searchableFields.push(...(x as any).topics);
        if (Array.isArray((x as any).tags)) searchableFields.push(...(x as any).tags);
        if (Array.isArray((x as any).skills)) searchableFields.push(...(x as any).skills);

        return searchableFields.some(
          (s) => s && typeof s === 'string' && s.toLowerCase().includes(q)
        );
      }) as any;
    }

    if (!items.length) {
      return (
        <div className="text-center py-28 border border-dashed rounded-[1.75rem] flex flex-col items-center px-6" style={{ borderColor: "var(--ed-line-strong)", backgroundColor: "var(--ed-surface)", color: "var(--ed-ink)" }}>
          <LayoutGrid className="w-10 h-10 mx-auto mb-5 opacity-40" strokeWidth={1.35} />
          <h3 className="text-xl font-semibold tracking-[-0.02em] mb-2">No items in this view</h3>
          <p className="text-sm mb-6" style={{ color: "var(--ed-muted)" }}>Try adjusting your filters or search query.</p>
          {(q || showStarredOnly || selectedLPTag || selectedLabTag || selectedWebTag || selectedIGTag || searchDate) && (
            <button 
              onClick={() => {
                setSearchQuery("");
                setShowStarredOnly(false);
                setSelectedLPTag("");
                setSelectedLabTag("");
                setSelectedWebTag("");
                setSelectedIGTag("");
                setSearchDate("");
              }}
              className="px-6 py-2.5 font-mono text-xs uppercase tracking-[0.12em] font-semibold transition-opacity hover:opacity-90 rounded-full cursor-pointer"
              style={{ backgroundColor: "var(--ed-accent)", color: "var(--ed-accent-ink)" }}
            >
              Clear filters
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 animate-fade-in-up">
          {items.map((item: any) => (
            <FeedCardItem
              key={item.id}
              item={item}
              tab={tabToRender}
              onStar={handleStarItem}
              onDelete={handleDeleteItem}
              onCopy={handleCopyItem}
              onClick={handleSelectItem}
              onEnrich={tabToRender === "lp" || tabToRender === "li" ? handleEnrichItem : undefined}
              showToast={showToast}
            />
          ))}
        </div>
      </div>
    );
  };

  const renderActiveModal = () => {
    if (!selectedItem) return null;

    if (selectedItem.type === "th") {
      const thItems = db.th || [];
      const currentIdx = thItems.findIndex((x) => x.id === selectedItem.id);
      const hasPrev = currentIdx > 0;
      const hasNext = currentIdx >= 0 && currentIdx < thItems.length - 1;

      return (
        <ThreadsModal
          key={selectedItem.id}
          item={selectedItem}
          currentIndex={currentIdx >= 0 ? currentIdx + 1 : undefined}
          totalCount={thItems.length > 0 ? thItems.length : undefined}
          onPrev={hasPrev ? () => setSelectedItem(thItems[currentIdx - 1]) : undefined}
          onNext={hasNext ? () => setSelectedItem(thItems[currentIdx + 1]) : undefined}
          onClose={() => { setSelectedItem(null); setModalDefaultEditing(false); }}
          onStar={() => {
            if (selectedItem) toggleStar(selectedItem.type, selectedItem.id);
            setSelectedItem((prev) =>
              prev ? { ...prev, starred: !prev.starred } : null,
            );
          }}
          onCopy={() => {
            if (selectedItem) {
              navigator.clipboard.writeText(selectedItem.url);
              showToast("Threads link copied!");
            }
          }}
        />
      );
    }

    if (selectedItem.type === "ig" || selectedItem.type === "igp") {
      const igItems = (currentTab === "ig" || currentTab === "igp")
        ? (db[currentTab] || [])
        : [...(db.ig || []), ...(db.igp || [])];
      const currentIdx = igItems.findIndex((x) => x.id === selectedItem.id);
      const hasPrev = currentIdx > 0;
      const hasNext = currentIdx >= 0 && currentIdx < igItems.length - 1;

      return (
        <InstagramModal
          key={selectedItem.id}
          item={selectedItem}
          currentIndex={currentIdx >= 0 ? currentIdx + 1 : undefined}
          totalCount={igItems.length > 0 ? igItems.length : undefined}
          onPrev={hasPrev ? () => setSelectedItem(igItems[currentIdx - 1]) : undefined}
          onNext={hasNext ? () => setSelectedItem(igItems[currentIdx + 1]) : undefined}
          onClose={() => { setSelectedItem(null); setModalDefaultEditing(false); }}
          onStar={() => {
            if (selectedItem) toggleStar(selectedItem.type, selectedItem.id);
            setSelectedItem((prev) =>
              prev ? { ...prev, starred: !prev.starred } : null,
            );
          }}
          onCopy={() => {
            if (selectedItem) {
              navigator.clipboard.writeText(selectedItem.url);
              showToast("Instagram link copied!");
            }
          }}
        />
      );
    }

    return (
      <ErrorBoundary fallbackTitle="Item Details Modal Error" onReset={() => { setSelectedItem(null); setModalDefaultEditing(false); }}>
        <Modal
          key={selectedItem.id}
          item={selectedItem}
          isAdmin={isEffectiveAdmin}
          defaultEditing={modalDefaultEditing}
          onClose={() => { setSelectedItem(null); setModalDefaultEditing(false); }}
          onStar={() => {
            if (selectedItem) toggleStar((selectedItem.type || currentTab || "lab") as ItemType, selectedItem.id);
            setSelectedItem((prev) =>
              prev ? { ...prev, starred: !prev.starred } : null,
            );
          }}
          onCopy={() => {
            if (selectedItem) {
              if (selectedItem.type === "li" && selectedItem.title && selectedItem.title !== "LinkedIn Member" && !selectedItem.title.startsWith("http")) {
                let copyText = selectedItem.title;
                if ((selectedItem as any).company) {
                  copyText += ` - ${(selectedItem as any).company}`;
                }
                navigator.clipboard.writeText(copyText);
                showToast("Profile details copied!");
                return;
              }
              navigator.clipboard.writeText(selectedItem.url || "");
              showToast("Link copied!");
            }
          }}
          onUpdate={(id, updates) => updateItem((selectedItem.type || currentTab || "lab") as ItemType, id, updates)}
        />
      </ErrorBoundary>
    );
  };

  const renderModals = () => (
    <>
      {renderActiveModal()}
      {/* Insta reel type feed: strictly applicable in mobile version (<768px), not website/desktop */}
      {isReelsFeedOpen && (
        <ReelsVideoFeedModal
          isOpen={isReelsFeedOpen}
          initialItemId={reelsFeedInitialId}
          items={[...(db.ig || []), ...(db.igp || []), ...(db.ys || []), ...(db.yt || [])]}
          onClose={() => {
            setIsReelsFeedOpen(false);
            setReelsFeedInitialId(null);
          }}
          onStar={(it) => toggleStar(it.type, it.id)}
          onCopy={(it) => {
            navigator.clipboard.writeText(it.url || "");
            showToast("Video link copied!");
          }}
          showToast={showToast}
          onSelectNormalModal={(it) => {
            setIsReelsFeedOpen(false);
            setSelectedItem(it);
          }}
        />
      )}
    </>
  );

  const renderLinkManagerContent = () => (
    <div className="space-y-6">
      {/* Category Pills */}
      <div className="flex overflow-x-auto gap-2 pb-2 no-scrollbar border-b border-white/10">
        {(["yt", "ypl", "ys", "lp", "tw", "ig", "igp", "th", "blog", "email", "git", "web", "lab"] as ItemType[]).map((t) => (
          <button
            key={t}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 border cursor-pointer ${
              adminTab === t
                ? "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40 font-semibold shadow-sm"
                : "bg-white/[0.03] text-slate-400 hover:text-white hover:bg-white/[0.06] border-white/5"
            }`}
            onClick={() => {
              setAdminTab(t as ItemType);
              setAdminSearchQuery("");
            }}
          >
            {t === "yt" && <PlayCircle className="w-3.5 h-3.5 text-red-400" />}
            {t === "ypl" && <PlayCircle className="w-3.5 h-3.5 text-red-500" />}
            {t === "ys" && <PlayCircle className="w-3.5 h-3.5 text-rose-400" />}
            {t === "lp" && <Linkedin className="w-3.5 h-3.5 text-blue-400" />}
            {t === "tw" && <Twitter className="w-3.5 h-3.5 text-sky-400" />}
            {t === "ig" && <Instagram className="w-3.5 h-3.5 text-pink-400" />}
            {t === "igp" && <Instagram className="w-3.5 h-3.5 text-pink-500" />}
            {t === "th" && <span className="w-3.5 h-3.5 text-white flex items-center justify-center font-bold text-xs leading-none">@</span>}
            {t === "blog" && <FileText className="w-3.5 h-3.5 text-cyan-400" />}
            {t === "email" && <Mail className="w-3.5 h-3.5 text-amber-400" />}
            {t === "git" && <Github className="w-3.5 h-3.5 text-slate-200" />}
            {t === "web" && <Globe2 className="w-3.5 h-3.5 text-blue-400" />}
            {t === "lab" && <svg className="w-3.5 h-3.5 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2v7.31"/><path d="M14 9.3V1.99"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/></svg>}
            <span>
              {t === "yt" ? "YouTube" : t === "ypl" ? "Playlists" : t === "ys" ? "Shorts" : t === "lp" ? "LinkedIn" : t === "tw" ? "Twitter/X" : t === "ig" ? "Reels" : t === "igp" ? "IG Posts" : t === "th" ? "Threads" : t === "blog" ? "Blogs" : t === "email" ? "Job Contacts" : t === "git" ? "GitHub" : t === "web" ? "Websites" : t === "lab" ? "Labs" : ""}
            </span>
          </button>
        ))}
      </div>

            <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-6 md:p-8 mb-8 shadow-sm relative overflow-hidden">
              <h2 className="text-lg font-semibold mb-6 flex items-center gap-2 text-[#EDEDED]">
                 <div className="w-2 h-4 bg-fuchsia-500 rounded-sm" />
                 Add New {adminTab === "yt" ? "YouTube Video" : adminTab === "ypl" ? "YouTube Playlist" : adminTab === "ys" ? "Short" : adminTab === "blog" ? "Blog" : adminTab === "email" ? "Email" : adminTab === "lp" ? "LinkedIn Post" : adminTab === "li" ? "LinkedIn Profile" : adminTab === "tw" ? "Twitter/X Link" : adminTab === "git" ? "GitHub Repo" : adminTab === "ig" ? "Instagram Reels" : adminTab === "igp" ? "Instagram Post" : adminTab === "th" ? "Threads" : adminTab === "web" ? "Website" : adminTab === "lab" ? "Lab/Course" : "Link"}
              </h2>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  className="flex-1 bg-[#18181B] border border-[#27272A] rounded-md px-4 py-2.5 text-sm text-[#EDEDED] placeholder-[#71717A] focus:outline-none focus:border-[#EDEDED] transition-all shadow-sm"
                  placeholder={`Paste ${adminTab === "yt" ? "YouTube" : adminTab === "ypl" ? "YouTube Playlist" : adminTab === "ys" ? "Shorts" : adminTab === "blog" ? "Blog" : adminTab === "lp" ? "LinkedIn Post" : adminTab === "li" ? "LinkedIn Profile" : adminTab === "tw" ? "Twitter/X" : adminTab === "git" ? "GitHub" : adminTab === "ig" ? "Instagram Reels" : adminTab === "igp" ? "Instagram Post" : adminTab === "th" ? "Threads" : adminTab === "web" ? "Website" : adminTab === "lab" ? "Lab/Course" : "Link"} URL...`}
                  value={addInput}
                  onChange={(e) => setAddInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddLink();
                  }}
                />
                <button
                  type="button"
                  className="px-6 py-2.5 bg-[#EDEDED] text-[#09090B] hover:bg-white font-semibold rounded-md text-sm transition-all disabled:opacity-50 flex items-center justify-center min-w-[110px] shadow-sm cursor-pointer disabled:cursor-not-allowed"
                  onClick={handleAddLink}
                  disabled={loading || !addInput.trim()}
                  title={!addInput.trim() ? "Enter a URL to add" : "Add Link to collection"}
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-black" />
                      <span>Adding...</span>
                    </div>
                  ) : (
                    "Add Link"
                  )}
                </button>
              </div>
            </div>

            {adminTab === "blog" && (
              <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-6 mb-8 shadow-sm">
                <h2 className="text-lg font-semibold mb-6">
                  Add Blog Manually
                </h2>
                <div className="flex flex-col gap-4">
                  <input
                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 transition-all"
                    placeholder="Blog Title *"
                    value={manualBlog.title}
                    onChange={(e) =>
                      setManualBlog({ ...manualBlog, title: e.target.value })
                    }
                  />
                  <div className="flex gap-3">
                    <input
                       className="flex-1 bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 transition-all"
                      placeholder="Blog URL *"
                      value={manualBlog.url}
                      onChange={(e) =>
                        setManualBlog({ ...manualBlog, url: e.target.value })
                      }
                    />
                    <button
                      onClick={handleFetchBlogDetails}
                      disabled={!manualBlog.url || loading}
                      className="px-4 py-3 bg-white/[0.03] hover:bg-white/[0.05] border border-white/10 rounded-xl text-slate-200 hover:text-white transition-colors whitespace-nowrap text-sm font-medium"
                    >
                      Fetch Auto
                    </button>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <input
                       className="flex-1 bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 transition-all"
                      placeholder="Platform (e.g., Medium, Hashnode)"
                      value={manualBlog.platform}
                      onChange={(e) =>
                        setManualBlog({
                          ...manualBlog,
                          platform: e.target.value,
                        })
                      }
                    />
                    <input
                       className="flex-1 bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 transition-all"
                      placeholder="Thumbnail URL (Optional)"
                      value={manualBlog.thumbnail}
                      onChange={(e) =>
                        setManualBlog({
                          ...manualBlog,
                          thumbnail: e.target.value,
                        })
                      }
                    />
                  </div>
                  <textarea
                     className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 transition-all resize-none h-32"
                    placeholder="Short Description (Optional)"
                    value={manualBlog.description}
                    onChange={(e) =>
                      setManualBlog({
                        ...manualBlog,
                        description: e.target.value,
                      })
                    }
                  />
                  <button
                    className="w-full py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-black font-semibold rounded-xl transition-all duration-300 disabled:opacity-50 flex items-center justify-center mt-2 shadow-sm"
                    onClick={handleManualBlogSubmit}
                    disabled={!manualBlog.title || !manualBlog.url || loading}
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      "Save Blog"
                    )}
                  </button>
                </div>
              </div>
            )}

            {(adminTab === "email" ) && (
              <div className="bg-black/20/[0.02] border border-white/[0.05] rounded-2xl p-6 md:p-8 mb-8 backdrop-blur-sm shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold">
                    Add "Job Contact / Email"
                  </h2>
                  <button
                    onClick={() => setIsBulkEmail(!isBulkEmail)}
                    className="text-xs bg-white/[0.05] hover:bg-black/20/20 px-3 py-1.5 rounded-full transition-colors"
                  >
                    {isBulkEmail ? "Switch to Single" : "Switch to Bulk"}
                  </button>
                </div>

                {isBulkEmail ? (
                  <div className="flex flex-col gap-4">
                    <select
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-white focus:outline-none focus:border-violet-500/50 transition-all appearance-none"
                      value={bulkRole}
                      onChange={(e) => setBulkRole(e.target.value)}
                    >
                      <option value="">Select Category / Role (Optional)</option>
                      {JOB_ROLES.map(role => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                    <textarea
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 transition-all resize-none h-48"
                      placeholder="Paste multiple emails here...&#10;Format options:&#10;company@email.com&#10;Company Name, company@email.com"
                      value={bulkEmailText}
                      onChange={(e) => setBulkEmailText(e.target.value)}
                    />
                    <button
                      className="w-full py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-black font-semibold rounded-xl transition-all duration-300 disabled:opacity-50 flex items-center justify-center mt-2 shadow-sm"
                      onClick={handleBulkEmailSubmit}
                      disabled={!bulkEmailText.trim() || loading}
                    >
                      {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        "Save Bulk Contacts"
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <input
                       className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 transition-all"
                      placeholder="Company Name *"
                      value={manualEmail.company}
                      onChange={(e) =>
                        setManualEmail({ ...manualEmail, company: e.target.value })
                      }
                    />
                    <input
                       className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 transition-all"
                      placeholder="Email Address *"
                      value={manualEmail.email}
                      onChange={(e) =>
                        setManualEmail({ ...manualEmail, email: e.target.value })
                      }
                      onBlur={() => {
                        const details = extractEmailDetails(manualEmail.email);
                        setManualEmail(prev => ({
                          ...prev,
                          company: prev.company || details.company
                        }));
                      }}
                    />
                    <select
                       className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-white focus:outline-none focus:border-violet-500/50 transition-all appearance-none"
                      value={manualEmail.role}
                      onChange={(e) =>
                        setManualEmail({ ...manualEmail, role: e.target.value })
                      }
                    >
                      <option value="">Select Category / Role (Optional)</option>
                      {JOB_ROLES.map(role => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                    <textarea
                       className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 transition-all resize-none h-32"
                      placeholder="Notes (e.g., 'For Job-related queries email us at...')"
                      value={manualEmail.notes}
                      onChange={(e) =>
                        setManualEmail({ ...manualEmail, notes: e.target.value })
                      }
                    />
                    <button
                      className="w-full py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-black font-semibold rounded-xl transition-all duration-300 disabled:opacity-50 flex items-center justify-center mt-2 shadow-sm"
                      onClick={handleManualEmailSubmit}
                      disabled={!manualEmail.company || !manualEmail.email || loading}
                    >
                      {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        "Save Contact"
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="mb-4 flex flex-col gap-3 border-b border-[#27272A] pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <h2 className="text-sm font-medium text-[#EDEDED]">
                    Manage Collection
                  </h2>
                  <div className="text-xs font-medium text-[#A1A1AA] bg-white/[0.03] px-2.5 py-0.5 rounded-full">{db[adminTab].length} items</div>
                </div>
                {(adminTab === "email" ) && (
                   <button 
                     onClick={handleAutoFillDetails}
                     disabled={loading || db[adminTab].length === 0}
                     className="text-xs bg-fuchsia-500/10 text-fuchsia-400 hover:bg-gradient-to-r from-violet-600 to-fuchsia-600/30 px-3 py-1.5 rounded-full transition-colors flex items-center justify-center gap-1.5 w-fit disabled:opacity-50"
                   >
                     {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                     Auto-fill Missing Details
                   </button>
                )}
              </div>

              {/* Search bar for admin items */}
              <div className="relative w-full">
                <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={adminSearchQuery}
                  onChange={(e) => setAdminSearchQuery(e.target.value)}
                  placeholder={`Search ${adminTab === "yt" ? "YouTube" : adminTab === "ypl" ? "Playlists" : adminTab === "ys" ? "Shorts" : adminTab === "blog" ? "Blogs" : adminTab === "email" ? "Emails" : adminTab === "lp" ? "LinkedIn Posts" : adminTab === "li" ? "LinkedIn Profiles" : adminTab === "tw" ? "Twitter/X" : adminTab === "git" ? "GitHub Repos" : adminTab === "ig" ? "Instagram Reels" : adminTab === "igp" ? "Instagram Posts" : adminTab === "th" ? "Threads" : adminTab === "web" ? "Websites" : adminTab === "lab" ? "Labs" : "items"} by title, URL, tags, company...`}
                  className="w-full bg-[#121215] border border-white/10 rounded-xl pl-10 pr-9 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 transition-all"
                />
                {adminSearchQuery && (
                  <button
                    onClick={() => setAdminSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white p-0.5"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            
            <div className="space-y-3">
              {(() => {
                const q = adminSearchQuery.toLowerCase().trim();
                const filteredItems = (db[adminTab] || []).filter((item: any) => {
                  if (!q) return true;
                  const matchTitle = item.title?.toLowerCase().includes(q);
                  const matchUrl = item.url?.toLowerCase().includes(q);
                  const matchDesc = item.description?.toLowerCase().includes(q);
                  const matchCompany = item.company?.toLowerCase().includes(q);
                  const matchHeading = item.heading?.toLowerCase().includes(q);
                  const matchRole = item.role?.toLowerCase().includes(q);
                  const matchPlatform = item.platform?.toLowerCase().includes(q);
                  const matchAuthor = item.author?.toLowerCase().includes(q);
                  const matchTags = Array.isArray(item.tags) && item.tags.some((t: string) => t.toLowerCase().includes(q));
                  return matchTitle || matchUrl || matchDesc || matchCompany || matchHeading || matchRole || matchPlatform || matchAuthor || matchTags;
                });

                if (filteredItems.length === 0) {
                  return (
                    <div className="text-center py-12 text-white/40 bg-black/20 border border-white/10 rounded-xl border-dashed">
                      {adminSearchQuery ? `No items found matching "${adminSearchQuery}"` : "No items in this collection yet."}
                    </div>
                  );
                }

                return filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-transparent border border-[#27272A] rounded-md cursor-pointer hover:border-[#3F3F46] hover:bg-[#09090B] transition-colors group mb-2"
                  onClick={() => {
                    setModalDefaultEditing(false);
                    setSelectedItem({ ...item, type: (item.type || adminTab || "lab") as any });
                  }}
                >
                  <div className="truncate flex-1 mr-4">
                    <div className="text-sm font-medium text-[#EDEDED] truncate">
                      {(item as any).heading
                        ? <span className="text-fuchsia-400 mr-2">{(item as any).heading} -</span>
                        : ""}
                      {item.title}
                    </div>
                    <div className="text-xs text-[#A1A1AA] truncate mt-0.5">
                      {item.url}
                    </div>
                    {(adminTab === "email" ) && (
                      <div className="flex flex-col gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2">
                          {(item as any).role && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-fuchsia-500/10 text-fuchsia-400 border border-orange-500/20">
                              {(item as any).role}
                            </span>
                          )}
                          <select 
                            className="w-full max-w-[200px] bg-transparent hover:bg-white/[0.03] border border-transparent hover:border-white/10 focus:bg-white/[0.05] rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all appearance-none cursor-pointer"
                            value={(item as any).role || ""}
                            onChange={(e) =>
                              updateItem(adminTab, item.id, { role: e.target.value })
                            }
                          >
                            <option value="">Set Role / Category</option>
                            {JOB_ROLES.map(role => (
                              <option key={role} value={role}>{role}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                    {(adminTab === "li" || adminTab === "lp" || adminTab === "th" || adminTab === "tw" || adminTab === "git" || adminTab === "yt" || adminTab === "ys" || adminTab === "ypl") && (
                      <div className="flex flex-col gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
                        <input 
                          className="w-full max-w-[300px] bg-transparent hover:bg-white/[0.03] border border-transparent hover:border-white/10 focus:bg-white/[0.05] rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all"
                          placeholder={adminTab === "lp" ? "Post Topic" : adminTab === "th" || adminTab === "tw" ? "Topic / Title" : "Title / Name"}
                          value={item.title || ""}
                          onChange={(e) =>
                            updateItem(adminTab, item.id, { title: e.target.value })
                          }
                        />
                      </div>
                    )}
                    {(adminTab === "ig" || adminTab === "igp") && (
                      <div className="flex flex-col gap-2.5 mt-3 w-full max-w-[500px]" onClick={(e) => e.stopPropagation()}>
                        <div className="flex flex-wrap items-center gap-2">
                          <input 
                            className="flex-1 min-w-[180px] bg-transparent hover:bg-white/[0.03] border border-white/10 focus:bg-white/[0.05] rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:border-pink-500/50 focus:ring-1 focus:ring-pink-500/50 focus:outline-none transition-all"
                            placeholder={adminTab === "ig" ? "Reel Title (e.g. Docker in 60s)" : "Post Title"}
                            value={item.title || ""}
                            onChange={(e) =>
                              updateItem(adminTab, item.id, { title: e.target.value })
                            }
                          />
                          <input 
                            className="w-36 bg-transparent hover:bg-white/[0.03] border border-white/10 focus:bg-white/[0.05] rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:border-pink-500/50 focus:ring-1 focus:ring-pink-500/50 focus:outline-none transition-all"
                            placeholder="Heading / Topic"
                            value={(item as any).heading || ""}
                            onChange={(e) =>
                              updateItem(adminTab, item.id, { heading: e.target.value })
                            }
                          />
                          <div className="flex items-center gap-1.5 ml-auto">
                            <span className="text-[11px] text-white/50">Section:</span>
                            <select
                              className="bg-[#121216] hover:bg-[#1a1a20] border border-pink-500/30 rounded-lg px-2.5 py-1.5 text-xs text-pink-300 focus:outline-none focus:border-pink-500 transition-colors cursor-pointer"
                              value={item.type || adminTab}
                              onChange={(e) => {
                                const newType = e.target.value as ItemType;
                                updateItem(adminTab, item.id, { type: newType });
                                showToast(`Moved to ${newType === "ig" ? "Instagram Reels" : "Instagram Posts"}`);
                              }}
                            >
                              <option value="ig">Reel</option>
                              <option value="igp">Post</option>
                            </select>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <input 
                            className="w-full bg-transparent hover:bg-white/[0.03] border border-white/10 focus:bg-white/[0.05] rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/30 focus:border-pink-500/50 focus:ring-1 focus:ring-pink-500/50 focus:outline-none transition-all"
                            placeholder="Tags (comma separated, e.g. devops, docker, kubernetes, aws)"
                            value={Array.isArray((item as any).tags) ? (item as any).tags.join(", ") : ((item as any).tags || "")}
                            onChange={(e) => {
                              const rawVal = e.target.value;
                              const parsedTags = rawVal.split(",").map((s: string) => s.trim().replace(/^#/, "")).filter(Boolean);
                              updateItem(adminTab, item.id, { tags: parsedTags });
                            }}
                          />
                          {Array.isArray((item as any).tags) && (item as any).tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {(item as any).tags.map((t: string, idx: number) => (
                                <span key={idx} className="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-300 border border-pink-500/20 font-medium">
                                  #{t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    {(adminTab === "li" || adminTab === "lp") && (
                      <div className="flex flex-col gap-2 mt-1 w-full" onClick={(e) => e.stopPropagation()}>
                        <input 
                          className="w-full max-w-[300px] bg-transparent hover:bg-white/[0.03] border border-transparent hover:border-white/10 focus:bg-white/[0.05] rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all"
                          placeholder="Company Name"
                          value={(item as any).company || ""}
                          onChange={(e) =>
                            updateItem(adminTab, item.id, { company: e.target.value })
                          }
                        />
                      </div>
                    )}
                    {(adminTab === "lp" || adminTab === "li") && (
                      <div className="flex flex-col gap-2 mt-2 w-full" onClick={(e) => e.stopPropagation()}>
                        {adminTab === "lp" && (
                          <input
                            className="w-full max-w-[300px] bg-transparent hover:bg-white/[0.03] border border-transparent hover:border-white/10 focus:bg-white/[0.05] rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 focus:outline-none transition-all"
                            placeholder="Set category (AWS, Azure, AI, DevOps...)"
                            value={(item as any).heading || ""}
                            onChange={(e) =>
                              updateItem("lp", item.id, { heading: e.target.value })
                            }
                          />
                        )}
                        <textarea
                          className="w-full max-w-[500px] bg-white/[0.03] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white placeholder-white/30 focus:border-violet-500/50 focus:outline-none transition-all h-16 resize-none font-light"
                          placeholder="Description / Key takeaways..."
                          value={item.description || ""}
                          onChange={(e) =>
                            updateItem(adminTab, item.id, { description: e.target.value })
                          }
                        />
                      </div>
                    )}
                    {(adminTab === "lab" || adminTab === "web") && (
                      <div className="flex flex-col gap-2 mt-3 w-full" onClick={(e) => e.stopPropagation()}>
                        <div className="flex flex-wrap items-center gap-2">
                          <input 
                            className="w-full max-w-[320px] bg-transparent hover:bg-white/[0.03] border border-white/10 focus:bg-white/[0.05] rounded-lg px-3 py-1.5 text-sm text-white placeholder-white/30 focus:border-amber-500/50 focus:outline-none transition-all"
                            placeholder="Title / Name"
                            value={item.title || ""}
                            onChange={(e) =>
                              updateItem(adminTab, item.id, { title: e.target.value })
                            }
                          />
                          <input 
                            className="w-40 bg-transparent hover:bg-white/[0.03] border border-white/10 focus:bg-white/[0.05] rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/30 focus:border-amber-500/50 focus:outline-none transition-all"
                            placeholder="Platform (e.g. KodeKloud)"
                            value={(item as any).platform || ""}
                            onChange={(e) =>
                              updateItem(adminTab, item.id, { platform: e.target.value })
                            }
                          />
                          {adminTab === "lab" && (
                            <>
                              <select
                                className="bg-[#09090b] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-amber-500/50 focus:outline-none cursor-pointer"
                                value={(item as any).difficulty || "Hands-on"}
                                onChange={(e) =>
                                  updateItem("lab", item.id, { difficulty: e.target.value })
                                }
                              >
                                <option value="Hands-on">Hands-on</option>
                                <option value="Beginner">Beginner</option>
                                <option value="Intermediate">Intermediate</option>
                                <option value="Advanced">Advanced</option>
                              </select>
                              <input 
                                className="w-28 bg-transparent hover:bg-white/[0.03] border border-white/10 focus:bg-white/[0.05] rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/30 focus:border-amber-500/50 focus:outline-none transition-all"
                                placeholder="Duration (e.g. 45m)"
                                value={(item as any).duration || ""}
                                onChange={(e) =>
                                  updateItem("lab", item.id, { duration: e.target.value })
                                }
                              />
                            </>
                          )}
                        </div>
                        <textarea
                          className="w-full max-w-[520px] bg-white/[0.03] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/30 focus:border-amber-500/50 focus:outline-none transition-all h-14 resize-none font-light"
                          placeholder="Description / notes..."
                          value={item.description || ""}
                          onChange={(e) =>
                            updateItem(adminTab, item.id, { description: e.target.value })
                          }
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 mt-3 sm:mt-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setModalDefaultEditing(true);
                        setSelectedItem({ ...item, type: (item.type || adminTab || "lab") as any });
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-500/40 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
                      title="Edit details popup"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 text-fuchsia-400 opacity-80 sm:opacity-0 group-hover:opacity-100 hover:bg-fuchsia-500/10 rounded-lg transition-all flex items-center justify-center cursor-pointer"
                        title="Preview link"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleStar(adminTab, item.id);
                      }}
                      className={`p-2 rounded-lg transition-all ${item.starred ? "text-amber-400 bg-amber-400/10" : "text-white/40 opacity-80 sm:opacity-0 group-hover:opacity-100 hover:bg-white/[0.05] hover:text-white"}`}
                      title="Star item"
                    >
                      <Star className={`w-4 h-4 ${item.starred ? "fill-current" : ""}`} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteItem(adminTab, item.id);
                      }}
                      className="p-2 text-red-400 opacity-80 sm:opacity-0 group-hover:opacity-100 hover:bg-red-500/10 rounded-lg transition-all"
                      title="Delete item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                ));
              })()}
            </div>
          </div>
  );

  if (view === "admin") {
    return (
      <>
        <AdminLayout
          db={db}
          onNavigateHome={() => setView("feed")}
          onExportData={() => navigate("/admin/export")}
          renderLinkManagerContent={renderLinkManagerContent}
        />
        {renderModals()}
        <EmailAccessModal />
      </>
    );
  }

  if (view === "dashboard") {
    if (!user) {
      return (
        <EmailAccessModal
          mode="gate"
          title="Enter your Email ID"
          subtitle="Enter your email ID to view your bookmarks and saved progress—no password required."
          onBackHome={() => setView("landing")}
        />
      );
    }
    return (
      <div className="min-h-screen bg-[#050810] text-white font-sans">
        <UserDashboard db={db} onSelectItem={handleSelectItem} />
        {renderModals()}
        <EmailAccessModal />
      </div>
    );
  }

  if (view === "landing") {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#F3F6F1] flex items-center justify-center text-[#46594F] font-medium">Loading...</div>}>
        <LandingPage setView={setView} onSelectTab={(tab) => setCurrentTab(tab as ItemType)} />
        {renderModals()}
        <EmailAccessModal />
      </Suspense>
    );
  }

  if (!user) {
    return (
      <EmailAccessModal
        mode="gate"
        onBackHome={() => setView("landing")}
      />
    );
  }

  return (
    <div
      data-theme={feedTheme}
      className="ed-root min-h-screen font-sans relative z-0 flex transition-colors duration-500"
      style={{ backgroundColor: "var(--ed-bg)", color: "var(--ed-ink)" }}
    >
      {/* Tactile fixed film grain (exact match to Home) */}
      <div className="ed-grain" aria-hidden="true" />

      {/* Quiet Editorial Sidebar */}
      <aside className="ed-feed-sidebar w-[264px] hidden md:flex flex-col relative z-20 sticky top-0 h-[100dvh] shrink-0">
        <div
          className="px-6 py-6 border-b flex items-center justify-between"
          style={{ borderColor: "var(--ed-line)" }}
        >
          <button
            type="button"
            onClick={() => setView("landing")}
            className="flex items-center gap-2.5 text-left hover:opacity-80 transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded-lg"
            style={{ outlineColor: "var(--ed-signal)" }}
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--ed-signal)" }}
            />
            <span className="text-[15px] font-semibold tracking-[-0.025em]" style={{ color: "var(--ed-ink)" }}>
              DevOps Store
            </span>
          </button>

          <span
            className="font-mono text-[10px] uppercase tracking-[0.16em]"
            style={{ color: "var(--ed-muted)" }}
          >
            Archive
          </span>
        </div>

        <nav
          aria-label="Feed collections"
          className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6 custom-scrollbar"
        >
          {FEED_NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <div
                className="px-3 pb-1.5 font-mono text-[10px] uppercase tracking-[0.2em]"
                style={{ color: "var(--ed-muted)" }}
              >
                {group.label}
              </div>

              {group.tabs.map(({ id: t, name }) => {
                const isActive = currentTab === t && !searchQuery.trim();
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setCurrentTab(t);
                      if (searchQuery) {
                        setSearchQuery("");
                        setSearchSectionFilter("all");
                      }
                    }}
                    className="group relative w-full flex items-center justify-between px-3 py-2 rounded-full text-[13px] font-medium transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{
                      backgroundColor: isActive ? "var(--ed-accent)" : "transparent",
                      color: isActive ? "var(--ed-accent-ink)" : "var(--ed-muted)",
                      outlineColor: "var(--ed-signal)",
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = "var(--ed-tray)";
                        e.currentTarget.style.color = "var(--ed-ink)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = "transparent";
                        e.currentTarget.style.color = "var(--ed-muted)";
                      }
                    }}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {t === "yt" && <PlayCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />}
                      {t === "ypl" && <ListVideo className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />}
                      {t === "ys" && <Film className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />}
                      {t === "lp" && <Linkedin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />}
                      {t === "tw" && <Twitter className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />}
                      {t === "ig" && <Instagram className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />}
                      {t === "igp" && <Instagram className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />}
                      {t === "th" && <span className="w-3.5 h-3.5 shrink-0 flex items-center justify-center font-mono font-semibold text-xs leading-none">@</span>}
                      {t === "blog" && <FileText className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />}
                      {t === "email" && <Mail className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />}
                      {t === "git" && <Github className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />}
                      {t === "web" && <Globe2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />}
                      {t === "lab" && <Terminal className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />}
                      <span className="truncate">{name}</span>
                    </span>

                    <span
                      className="font-mono text-[10px] tabular-nums opacity-70 pl-2"
                    >
                      {db[t]?.length || 0}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer: Home link + Theme Toggle */}
        <div
          className="px-4 py-4 border-t flex items-center justify-between gap-2"
          style={{ borderColor: "var(--ed-line)" }}
        >
          <button
            type="button"
            onClick={() => setView("landing")}
            className="inline-flex items-center gap-1.5 text-xs font-medium opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
            style={{ color: "var(--ed-ink)" }}
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={toggleFeedTheme}
            aria-label={isFeedLight ? "Switch to obsidian dark mode" : "Switch to alabaster light mode"}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors cursor-pointer"
            style={{
              borderColor: "var(--ed-line)",
              backgroundColor: "var(--ed-tray)",
              color: "var(--ed-ink)",
            }}
          >
            {isFeedLight ? <Moon className="w-3.5 h-3.5" strokeWidth={1.5} /> : <Sun className="w-3.5 h-3.5" strokeWidth={1.5} />}
            <span>{isFeedLight ? "Dark" : "Light"}</span>
          </button>
        </div>
      </aside>

      {/* Main Scroll Column */}
      <div className="flex-1 min-w-0 relative z-10 max-h-[100dvh] overflow-y-auto custom-scrollbar">
        {/* Frosted Sticky Header */}
        <header className="ed-feed-topbar sticky top-0 z-20 px-4 sm:px-8 py-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3 w-full">
            {/* Mobile brand + reels button */}
            <div className="flex items-center gap-2 md:hidden shrink-0">
              <button
                type="button"
                onClick={() => setView("landing")}
                aria-label="Back to home"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer"
                style={{ borderColor: "var(--ed-line)", backgroundColor: "var(--ed-tray)", color: "var(--ed-ink)" }}
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setReelsFeedInitialId(null);
                  setIsReelsFeedOpen(true);
                }}
                className="px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                style={{ backgroundColor: "var(--ed-accent)", color: "var(--ed-accent-ink)" }}
                title="Watch Reels feed"
              >
                <Film className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Reels</span>
              </button>
            </div>

            {/* Desktop global search + controls */}
            <div className="hidden md:flex flex-1 max-w-xl items-center gap-2.5">
              <div className="relative flex-1 group">
                <Search
                  className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50"
                  style={{ color: "var(--ed-ink)" }}
                  strokeWidth={1.6}
                />
                <input
                  className="w-full rounded-full border pl-10 pr-9 py-2 text-sm outline-none transition-colors"
                  style={{
                    backgroundColor: "var(--ed-tray)",
                    borderColor: "var(--ed-line)",
                    color: "var(--ed-ink)",
                  }}
                  placeholder="Search across all 13 sections..."
                  aria-label="Search all sections globally"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchSectionFilter("all");
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setSearchSectionFilter("all");
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 p-1 cursor-pointer"
                    style={{ color: "var(--ed-ink)" }}
                    aria-label="Clear global search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="relative shrink-0">
                <input
                  type="date"
                  aria-label="Filter by date added"
                  className="rounded-full border px-3.5 py-2 text-xs font-mono outline-none transition-colors cursor-pointer"
                  style={{
                    backgroundColor: "var(--ed-tray)",
                    borderColor: "var(--ed-line)",
                    color: "var(--ed-ink)",
                  }}
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  title="Filter by date added"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowStarredOnly(!showStarredOnly)}
                className="w-9 h-9 flex shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer"
                style={{
                  backgroundColor: showStarredOnly ? "var(--ed-accent)" : "var(--ed-tray)",
                  borderColor: showStarredOnly ? "var(--ed-accent)" : "var(--ed-line)",
                  color: showStarredOnly ? "var(--ed-accent-ink)" : "var(--ed-muted)",
                }}
                title="Show Starred Only"
                aria-label="Show starred items only"
                aria-pressed={showStarredOnly}
              >
                <Star className="w-3.5 h-3.5" fill={showStarredOnly ? "currentColor" : "none"} strokeWidth={1.6} />
              </button>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleFeedTheme}
                aria-label={isFeedLight ? "Switch to obsidian dark mode" : "Switch to alabaster light mode"}
                className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer"
                style={{
                  borderColor: "var(--ed-line)",
                  backgroundColor: "var(--ed-tray)",
                  color: "var(--ed-ink)",
                }}
              >
                {isFeedLight ? <Moon className="w-4 h-4" strokeWidth={1.5} /> : <Sun className="w-4 h-4" strokeWidth={1.5} />}
              </button>

              <EmailBadge isLight={isFeedLight} />
            </div>
          </div>

          {/* Mobile Search + Star Row */}
          <div className="flex md:hidden items-center gap-2">
            <div className="relative flex-1">
              <Search
                className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-50"
                style={{ color: "var(--ed-ink)" }}
                strokeWidth={1.6}
              />
              <input
                className="w-full rounded-full border pl-9 pr-8 py-2 text-xs outline-none"
                style={{
                  backgroundColor: "var(--ed-tray)",
                  borderColor: "var(--ed-line)",
                  color: "var(--ed-ink)",
                }}
                placeholder="Search all sections..."
                aria-label="Search all sections globally"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchSectionFilter("all");
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchSectionFilter("all");
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-60 p-1"
                  style={{ color: "var(--ed-ink)" }}
                  aria-label="Clear search"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowStarredOnly(!showStarredOnly)}
              className="w-8 h-8 flex shrink-0 items-center justify-center rounded-full border cursor-pointer"
              style={{
                backgroundColor: showStarredOnly ? "var(--ed-accent)" : "var(--ed-tray)",
                borderColor: showStarredOnly ? "var(--ed-accent)" : "var(--ed-line)",
                color: showStarredOnly ? "var(--ed-accent-ink)" : "var(--ed-muted)",
              }}
              aria-label="Show starred items only"
              aria-pressed={showStarredOnly}
            >
              <Star className="w-3.5 h-3.5" fill={showStarredOnly ? "currentColor" : "none"} strokeWidth={1.6} />
            </button>
          </div>

          {/* Mobile Tabs */}
          <div className="md:hidden flex overflow-x-auto gap-1.5 pb-0.5 no-scrollbar w-full">
            {(["yt", "ypl", "ys", "git", "lab", "web", "blog", "lp", "tw", "th", "ig", "igp", "email"] as ItemType[]).map((t) => {
              const active = currentTab === t && !searchQuery.trim();
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setCurrentTab(t as ItemType);
                    if (searchQuery) {
                      setSearchQuery("");
                      setSearchSectionFilter("all");
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap border cursor-pointer"
                  style={{
                    backgroundColor: active ? "var(--ed-accent)" : "transparent",
                    color: active ? "var(--ed-accent-ink)" : "var(--ed-muted)",
                    borderColor: active ? "var(--ed-accent)" : "var(--ed-line)",
                  }}
                >
                  {t === "yt" ? "YouTube" : t === "ypl" ? "Playlists" : t === "ys" ? "Shorts" : t === "lp" ? "LinkedIn" : t === "tw" ? "X / Twitter" : t === "ig" ? "Reels" : t === "igp" ? "IG Posts" : t === "th" ? "Threads" : t === "blog" ? "Blogs" : t === "email" ? "Emails" : t === "git" ? "GitHub" : t === "web" ? "Websites" : "Labs"}
                </button>
              );
            })}
          </div>
        </header>

        {/* Main Content */}
        <main className="px-4 sm:px-8 lg:px-10 py-8 sm:py-10 max-w-[1360px] mx-auto min-h-screen">
          <div
            className="mb-8 pb-7 border-b flex flex-col gap-5"
            style={{ borderColor: "var(--ed-line)" }}
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p
                  className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] mb-2"
                  style={{ color: "var(--ed-muted)" }}
                >
                  {searchQuery.trim() ? "Global Search" : "Curated Collection"}
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-semibold tracking-[-0.035em] leading-[1.06]"
                  style={{ color: "var(--ed-ink)" }}
                >
                  {searchQuery.trim() ? (
                    <>
                      Results for{" "}
                      <span className="font-serif italic font-normal">"{searchQuery}"</span>
                    </>
                  ) : (
                    currentTab === "yt" ? "YouTube Videos" : currentTab === "ys" ? "YouTube Shorts" : currentTab === "ypl" ? "YouTube Playlists" : currentTab === "lp" ? "LinkedIn Posts" : currentTab === "tw" ? "X / Twitter Posts" : currentTab === "blog" ? "Articles & Blogs" : currentTab === "email" ? "Hiring Directory" : currentTab === "git" ? "GitHub Repositories" : currentTab === "ig" ? "Instagram Reels" : currentTab === "igp" ? "Instagram Posts" : currentTab === "lab" ? "Hands-on Labs" : currentTab === "web" ? "Developer Resources" : currentTab === "th" ? "Threads Posts" : ""
                  )}
                </h2>
              </div>

              {!searchQuery.trim() && (
                <div
                  className="flex items-center gap-4 font-mono text-xs tabular-nums"
                  style={{ color: "var(--ed-muted)" }}
                >
                  <span>{db[currentTab]?.length || 0} Total</span>
                  <span aria-hidden="true">·</span>
                  <span>{db[currentTab]?.filter((i: any) => i.starred)?.length || 0} Starred</span>
                </div>
              )}
            </div>

            {(searchQuery || searchDate || showStarredOnly || selectedLPTag || selectedLabTag || selectedWebTag || selectedIGTag) && (
              <div
                className="flex flex-wrap items-center gap-2 rounded-2xl border px-4 py-3"
                style={{
                  backgroundColor: "var(--ed-tray)",
                  borderColor: "var(--ed-line)",
                }}
              >
                <span
                  className="font-mono text-[10px] uppercase tracking-[0.18em] mr-1"
                  style={{ color: "var(--ed-muted)" }}
                >
                  Active:
                </span>
                {searchQuery && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium"
                    style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                  >
                    "{searchQuery}"
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSearchSectionFilter("all");
                      }}
                      className="opacity-60 hover:opacity-100 ml-0.5 cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {selectedIGTag && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium"
                    style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                  >
                    #{selectedIGTag}
                    <button type="button" onClick={() => setSelectedIGTag("")} className="opacity-60 hover:opacity-100 cursor-pointer"><X className="w-3 h-3" /></button>
                  </span>
                )}
                {selectedLPTag && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium"
                    style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                  >
                    {selectedLPTag}
                    <button type="button" onClick={() => setSelectedLPTag("")} className="opacity-60 hover:opacity-100 cursor-pointer"><X className="w-3 h-3" /></button>
                  </span>
                )}
                {selectedLabTag && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium"
                    style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                  >
                    {selectedLabTag}
                    <button type="button" onClick={() => setSelectedLabTag("")} className="opacity-60 hover:opacity-100 cursor-pointer"><X className="w-3 h-3" /></button>
                  </span>
                )}
                {selectedWebTag && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium"
                    style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                  >
                    {selectedWebTag}
                    <button type="button" onClick={() => setSelectedWebTag("")} className="opacity-60 hover:opacity-100 cursor-pointer"><X className="w-3 h-3" /></button>
                  </span>
                )}
                {searchDate && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-mono"
                    style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                  >
                    {searchDate}
                    <button type="button" onClick={() => setSearchDate("")} className="opacity-60 hover:opacity-100 cursor-pointer"><X className="w-3 h-3" /></button>
                  </span>
                )}
                {showStarredOnly && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                    style={{ backgroundColor: "var(--ed-accent)", color: "var(--ed-accent-ink)" }}
                  >
                    Starred
                    <button type="button" onClick={() => setShowStarredOnly(false)} className="opacity-80 hover:opacity-100 cursor-pointer"><X className="w-3 h-3" /></button>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchDate("");
                    setShowStarredOnly(false);
                    setSelectedLPTag("");
                    setSelectedLabTag("");
                    setSelectedWebTag("");
                    setSelectedIGTag("");
                  }}
                  className="text-xs font-semibold ml-auto opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
                  style={{ color: "var(--ed-ink)" }}
                >
                  Clear all
                </button>
              </div>
            )}

            {!searchQuery && currentTab === "lp" && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {["AWS", "Azure", "DevOps", "Terraform", "Linux", "Interview", "Career", "AI", "Networking"].map((tag) => {
                  const active = selectedLPTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedLPTag(active ? "" : tag)}
                      className="px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border cursor-pointer"
                      style={{
                        backgroundColor: active ? "var(--ed-accent)" : "transparent",
                        color: active ? "var(--ed-accent-ink)" : "var(--ed-muted)",
                        borderColor: active ? "var(--ed-accent)" : "var(--ed-line)",
                      }}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            )}

            {!searchQuery && currentTab === "lab" && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {["All", "KodeKloud", "Hands-on", "AWS", "Kubernetes", "DevSecOps", "Docker", "Terraform", "Linux", "CI/CD"].map((tag) => {
                  const isSelected = (tag === "All" && !selectedLabTag) || selectedLabTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedLabTag(tag === "All" || selectedLabTag === tag ? "" : tag)}
                      className="px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border cursor-pointer"
                      style={{
                        backgroundColor: isSelected ? "var(--ed-accent)" : "transparent",
                        color: isSelected ? "var(--ed-accent-ink)" : "var(--ed-muted)",
                        borderColor: isSelected ? "var(--ed-accent)" : "var(--ed-line)",
                      }}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            )}

            {!searchQuery && currentTab === "web" && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {["All", "Documentation", "Cheatsheets", "Kubernetes", "Docker", "DevOps", "Cloud", "Security", "Tools"].map((tag) => {
                  const isSelected = (tag === "All" && !selectedWebTag) || selectedWebTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedWebTag(tag === "All" || selectedWebTag === tag ? "" : tag)}
                      className="px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border cursor-pointer"
                      style={{
                        backgroundColor: isSelected ? "var(--ed-accent)" : "transparent",
                        color: isSelected ? "var(--ed-accent-ink)" : "var(--ed-muted)",
                        borderColor: isSelected ? "var(--ed-accent)" : "var(--ed-line)",
                      }}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            )}

            {!searchQuery && (currentTab === "ig" || currentTab === "igp") && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {["All", "DevOps", "Docker", "Kubernetes", "AWS", "Linux", "Python", "CI/CD", "Cloud", "Architecture"].map((tag) => {
                  const isSelected = (tag === "All" && !selectedIGTag) || selectedIGTag.toLowerCase() === tag.toLowerCase();
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedIGTag(tag === "All" || selectedIGTag.toLowerCase() === tag.toLowerCase() ? "" : tag)}
                      className="px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border cursor-pointer"
                      style={{
                        backgroundColor: isSelected ? "var(--ed-accent)" : "transparent",
                        color: isSelected ? "var(--ed-accent-ink)" : "var(--ed-muted)",
                        borderColor: isSelected ? "var(--ed-accent)" : "var(--ed-line)",
                      }}
                    >
                      {tag === "All" ? tag : `#${tag}`}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="block">{renderFeed(currentTab)}</div>
        </main>
      </div>

      {renderModals()}

      {/* Admin Quick Add Modal Dialog */}
      {showAdminModal && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-md z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fade-in"
          onClick={() => setShowAdminModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Save Link / Quick Add"
            onClick={(e) => e.stopPropagation()}
            className="ed-bezel-shell w-full max-w-3xl max-h-[90vh] flex flex-col my-auto shadow-[0_40px_100px_-30px_rgba(0,0,0,0.6)]"
          >
            <div className="ed-bezel-core p-6 sm:p-8 flex flex-col max-h-[calc(90vh-1rem)]">
              {/* Header */}
              <div
                className="flex items-center justify-between pb-5 border-b shrink-0"
                style={{ borderColor: "var(--ed-line)" }}
              >
                <div>
                  <h2 className="text-xl font-semibold tracking-[-0.025em]" style={{ color: "var(--ed-ink)" }}>
                    Save Link / Quick Add
                  </h2>
                  <p className="text-xs mt-1" style={{ color: "var(--ed-muted)" }}>
                    Add videos, repositories, labs, or contacts directly to your archive
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  aria-label="Close modal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer"
                  style={{ borderColor: "var(--ed-line)", backgroundColor: "var(--ed-tray)", color: "var(--ed-ink)" }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto py-6 space-y-6 pr-1 custom-scrollbar">
                <div>
                  <label className="font-mono text-[10px] uppercase tracking-[0.18em] mb-2.5 block" style={{ color: "var(--ed-muted)" }}>
                    Content Type
                  </label>
                  <div className="flex overflow-x-auto gap-1.5 pb-2 no-scrollbar">
                    {(["yt", "ypl", "ys", "lp", "tw", "ig", "igp", "th", "blog", "email", "git", "web", "lab"] as ItemType[]).map((t) => {
                      const active = adminTab === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setAdminTab(t as ItemType)}
                          className="px-3.5 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 border cursor-pointer"
                          style={{
                            backgroundColor: active ? "var(--ed-accent)" : "transparent",
                            color: active ? "var(--ed-accent-ink)" : "var(--ed-muted)",
                            borderColor: active ? "var(--ed-accent)" : "var(--ed-line)",
                          }}
                        >
                          {t === "yt" ? "YouTube" : t === "ypl" ? "Playlists" : t === "ys" ? "Shorts" : t === "lp" ? "LinkedIn" : t === "tw" ? "X / Twitter" : t === "ig" ? "Reels" : t === "igp" ? "IG Posts" : t === "th" ? "Threads" : t === "blog" ? "Blogs" : t === "email" ? "Contacts" : t === "git" ? "GitHub" : t === "web" ? "Websites" : "Labs"}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Paste Link Box */}
                <div
                  className="rounded-2xl border p-5"
                  style={{ backgroundColor: "var(--ed-tray)", borderColor: "var(--ed-line)" }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold flex items-center gap-2" style={{ color: "var(--ed-ink)" }}>
                      <LinkIcon className="w-4 h-4" style={{ color: "var(--ed-signal)" }} />
                      Paste URL
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--ed-muted)" }}>
                      Auto-enriches
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      className="flex-1 rounded-xl border px-4 py-3 text-sm outline-none"
                      style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                      placeholder={`Paste ${adminTab === "yt" ? "YouTube" : adminTab === "ypl" ? "Playlist" : adminTab === "ys" ? "Short" : adminTab === "blog" ? "Blog" : adminTab === "lp" ? "LinkedIn Post" : adminTab === "li" ? "LinkedIn Profile" : adminTab === "tw" ? "X / Twitter" : adminTab === "git" ? "GitHub Repo" : adminTab === "ig" ? "Instagram Reel" : adminTab === "igp" ? "Instagram Post" : adminTab === "th" ? "Threads" : adminTab === "web" ? "Website" : adminTab === "lab" ? "Lab" : "Link"} URL...`}
                      value={addInput}
                      onChange={(e) => setAddInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddLink();
                      }}
                    />
                    <button
                      type="button"
                      className="px-5 py-2.5 rounded-full text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50 flex items-center justify-center min-w-[110px] cursor-pointer"
                      style={{ backgroundColor: "var(--ed-accent)", color: "var(--ed-accent-ink)" }}
                      onClick={handleAddLink}
                      disabled={loading || !addInput.trim()}
                    >
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Link"}
                    </button>
                  </div>
                </div>

                {adminTab === "blog" && (
                  <div
                    className="rounded-2xl border p-5 space-y-3"
                    style={{ backgroundColor: "var(--ed-tray)", borderColor: "var(--ed-line)" }}
                  >
                    <h3 className="text-sm font-semibold" style={{ color: "var(--ed-ink)" }}>Manual Blog Details</h3>
                    <input
                      className="w-full rounded-xl border px-4 py-2.5 text-sm outline-none"
                      style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                      placeholder="Blog Title *"
                      value={manualBlog.title}
                      onChange={(e) => setManualBlog({ ...manualBlog, title: e.target.value })}
                    />
                    <div className="flex gap-2">
                      <input
                        className="flex-1 rounded-xl border px-4 py-2.5 text-sm outline-none"
                        style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                        placeholder="Blog URL *"
                        value={manualBlog.url}
                        onChange={(e) => setManualBlog({ ...manualBlog, url: e.target.value })}
                      />
                      <button
                        type="button"
                        onClick={handleFetchBlogDetails}
                        disabled={!manualBlog.url || loading}
                        className="px-4 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer"
                        style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line-strong)", color: "var(--ed-ink)" }}
                      >
                        Fetch Auto
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        className="rounded-xl border px-4 py-2.5 text-sm outline-none"
                        style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                        placeholder="Platform (Medium, Dev.to...)"
                        value={manualBlog.platform}
                        onChange={(e) => setManualBlog({ ...manualBlog, platform: e.target.value })}
                      />
                      <input
                        className="rounded-xl border px-4 py-2.5 text-sm outline-none"
                        style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                        placeholder="Thumbnail URL (Optional)"
                        value={manualBlog.thumbnail}
                        onChange={(e) => setManualBlog({ ...manualBlog, thumbnail: e.target.value })}
                      />
                    </div>
                    <textarea
                      className="w-full rounded-xl border px-4 py-2.5 text-sm outline-none h-20 resize-none"
                      style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                      placeholder="Short Description..."
                      value={manualBlog.description}
                      onChange={(e) => setManualBlog({ ...manualBlog, description: e.target.value })}
                    />
                    <button
                      type="button"
                      onClick={handleManualBlogSubmit}
                      disabled={!manualBlog.title || !manualBlog.url || loading}
                      className="w-full py-2.5 rounded-full text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                      style={{ backgroundColor: "var(--ed-accent)", color: "var(--ed-accent-ink)" }}
                    >
                      {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Save Blog"}
                    </button>
                  </div>
                )}

                {adminTab === "email" && (
                  <div
                    className="rounded-2xl border p-5 space-y-3"
                    style={{ backgroundColor: "var(--ed-tray)", borderColor: "var(--ed-line)" }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-semibold" style={{ color: "var(--ed-ink)" }}>Add Hiring Contact</h3>
                      <button
                        type="button"
                        onClick={() => setIsBulkEmail(!isBulkEmail)}
                        className="text-xs px-3 py-1 rounded-full border font-medium cursor-pointer"
                        style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line-strong)", color: "var(--ed-ink)" }}
                      >
                        {isBulkEmail ? "Single Mode" : "Bulk Mode"}
                      </button>
                    </div>

                    {isBulkEmail ? (
                      <div className="space-y-3">
                        <select
                          className="w-full rounded-xl border px-4 py-2.5 text-sm outline-none"
                          style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                          value={bulkRole}
                          onChange={(e) => setBulkRole(e.target.value)}
                        >
                          <option value="">Select Category / Role (Optional)</option>
                          {JOB_ROLES.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                        <textarea
                          className="w-full rounded-xl border px-4 py-2.5 outline-none h-28 resize-none font-mono text-xs"
                          style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                          placeholder={`Paste emails...\ncompany@email.com\nCompany Name, company@email.com`}
                          value={bulkEmailText}
                          onChange={(e) => setBulkEmailText(e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={handleBulkEmailSubmit}
                          disabled={!bulkEmailText.trim() || loading}
                          className="w-full py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                          style={{ backgroundColor: "var(--ed-accent)", color: "var(--ed-accent-ink)" }}
                        >
                          {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Save Bulk Contacts"}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            className="rounded-xl border px-4 py-2.5 text-sm outline-none"
                            style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                            placeholder="Company *"
                            value={manualEmail.company}
                            onChange={(e) => setManualEmail({ ...manualEmail, company: e.target.value })}
                          />
                          <input
                            className="rounded-xl border px-4 py-2.5 text-sm outline-none"
                            style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                            placeholder="Email Address *"
                            value={manualEmail.email}
                            onChange={(e) => setManualEmail({ ...manualEmail, email: e.target.value })}
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <select
                            className="rounded-xl border px-4 py-2.5 text-sm outline-none"
                            style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                            value={manualEmail.role}
                            onChange={(e) => setManualEmail({ ...manualEmail, role: e.target.value })}
                          >
                            <option value="">Role / Category</option>
                            {JOB_ROLES.map((r) => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                          <input
                            className="rounded-xl border px-4 py-2.5 text-sm outline-none"
                            style={{ backgroundColor: "var(--ed-surface)", borderColor: "var(--ed-line)", color: "var(--ed-ink)" }}
                            placeholder="Notes (Optional)"
                            value={manualEmail.notes}
                            onChange={(e) => setManualEmail({ ...manualEmail, notes: e.target.value })}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleManualEmailSubmit}
                          disabled={!manualEmail.company || !manualEmail.email || loading}
                          className="w-full py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                          style={{ backgroundColor: "var(--ed-accent)", color: "var(--ed-accent-ink)" }}
                        >
                          {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Save Contact"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div
                className="pt-4 border-t flex items-center justify-between text-xs shrink-0"
                style={{ borderColor: "var(--ed-line)", color: "var(--ed-muted)" }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminModal(false);
                    setView("admin");
                  }}
                  className="hover:opacity-100 opacity-80 font-medium flex items-center gap-1.5 cursor-pointer"
                  style={{ color: "var(--ed-ink)" }}
                >
                  <Settings className="w-3.5 h-3.5" />
                  Open Full Admin Console
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="px-4 py-2 rounded-full border font-medium text-xs cursor-pointer"
                  style={{ borderColor: "var(--ed-line)", backgroundColor: "var(--ed-tray)", color: "var(--ed-ink)" }}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      <div
        className={`fixed bottom-6 right-6 rounded-full border px-5 py-3 text-xs font-medium flex items-center gap-2.5 transition-all duration-300 z-[999] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)] ${toastMsg ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95 pointer-events-none"}`}
        style={{
          backgroundColor: "var(--ed-surface)",
          borderColor: toastMsg?.err ? "#f43f5e" : "var(--ed-line-strong)",
          color: "var(--ed-ink)",
        }}
      >
        <span
          className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
          style={{
            backgroundColor: toastMsg?.err ? "#f43f5e" : "var(--ed-accent)",
            color: toastMsg?.err ? "#ffffff" : "var(--ed-accent-ink)",
          }}
        >
          {toastMsg?.err ? (
            <X className="w-3 h-3" />
          ) : (
            <Check className="w-3 h-3" />
          )}
        </span>
        <span>{toastMsg?.msg}</span>
      </div>

      {/* Global Email-ID-Only Access Modal */}
      <EmailAccessModal />

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.55s cubic-bezier(0.32, 0.72, 0, 1) forwards;
          opacity: 0;
        }
      `}} />
    </div>
  );
}

import { LogoIcon } from "./components/LogoIcon";
import AdminExport from "./components/AdminExport";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin/export" element={<AdminExport />} />
        <Route path="/*" element={<MainApp />} />
      </Routes>
    </BrowserRouter>
  );
}
