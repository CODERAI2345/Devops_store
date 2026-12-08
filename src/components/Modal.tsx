declare global {
  interface Window {
    instgrm?: {
      Embeds: {
        process(): void;
      };
    };
  }
}
import React, { useState, useEffect, useRef } from "react";
import { 
  X, 
  Clock, 
  Link as LinkIcon, 
  Edit2, 
  Save, 
  Upload, 
  Terminal, 
  Globe2,
  ExternalLink,
  Sparkles,
  Check,
  Info,
  Compass,
  ArrowRight,
  ListVideo,
  RefreshCw,
  CheckCircle2,
  PlayCircle,
  Layers,
  Bookmark,
} from "lucide-react";
import { HubItem } from "../types";
import { shortenUrl, ytId, ytPlaylistId, getPlaylistThumbnail } from "../utils";
import { ThreadsMediaCarousel, extractThreadsMedia } from "./ThreadsMediaCarousel";
import { useAuth } from "../context/AuthContext";

interface ModalProps {
  item: HubItem | null;
  isAdmin?: boolean;
  onClose: () => void;
  onStar: () => void;
  onCopy: () => void;
  onUpdate: (id: number | string, updates: Partial<HubItem>) => void;
  defaultEditing?: boolean;
}

export function Modal({
  item,
  isAdmin = false,
  onClose,
  onStar,
  onCopy,
  onUpdate,
  defaultEditing = false,
}: ModalProps) {
  const { user, isCompleted, isBookmarked, toggleProgress, toggleBookmark } = useAuth();
  const [isEditing, setIsEditing] = useState(defaultEditing);
  const [editData, setEditData] = useState<any>(() => ({ ...(item || {}) }));
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [isRefreshingMeta, setIsRefreshingMeta] = useState(false);
  const touchStartY = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const completed = item ? isCompleted(item.id) : false;
  const bookmarked = item ? isBookmarked(item.id) : false;

  useEffect(() => {
    if (item) {
      setEditData({ ...item });
      setIsEditing(Boolean(defaultEditing));
      
      if (item.type === 'ig' && item.shortcode) {
        if (!window.instgrm) {
          const script = document.createElement('script');
          script.src = 'https://www.instagram.com/embed.js';
          script.async = true;
          script.onload = () => window.instgrm?.Embeds.process();
          document.body.appendChild(script);
        } else {
          setTimeout(() => window.instgrm?.Embeds.process(), 100);
        }
      }

    }
  }, [item, defaultEditing]);

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Lock body scroll while modal is mounted
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  if (!item) return null;

  const itemType = (editData.type || item.type || "lab") as string;

  const handleSave = () => {
    // Convert comma-separated strings back to arrays for tags/skills/topics
    const updates = { ...editData };
    updates.type = updates.type || item.type || "lab";
    if (typeof updates.topics === "string")
      updates.topics = updates.topics
        .split(",")
        .map((s: string) => s.trim())
        .filter(Boolean);
    if (typeof updates.skills === "string")
      updates.skills = updates.skills
        .split(",")
        .map((s: string) => s.trim())
        .filter(Boolean);
    if (typeof updates.tags === "string")
      updates.tags = updates.tags
        .split(",")
        .map((s: string) => s.trim())
        .filter(Boolean);

    if (
      (item.type === "yt" || item.type === "ys" || item.type === "ypl") &&
      updates.url !== item.url
    ) {
      if (item.type === "ypl") {
        updates.pid = ytPlaylistId(updates.url) || updates.pid;
      } else {
        updates.vid = ytId(updates.url) || updates.vid;
      }
    }

    if (item.type === "th") {
      let imgList: string[] = [];
      if (typeof updates.images === "string") {
        imgList = updates.images.split("\n").map((s: string) => s.trim()).filter(Boolean);
      } else if (Array.isArray(updates.images)) {
        imgList = updates.images.map((s: string) => typeof s === "string" ? s.trim() : "").filter(Boolean);
      }
      if (imgList.length > 0) {
        updates.images = imgList;
        updates.media = imgList.map((u: string) => ({ url: u, type: "image" as const, alt: updates.title || "Threads photo" }));
        if (!updates.thumbnail || !imgList.includes(updates.thumbnail)) {
          updates.thumbnail = imgList[0];
        }
      }
    }

    onUpdate(item.id, updates);
    setIsEditing(false);
  };

  const handleThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
          
          setEditData((prev: any) => ({
            ...prev,
            thumbnail: dataUrl,
          }));
        };
        img.onerror = () => {
          console.error("Failed to load image for compression");
          // Fallback to original if compression fails
          setEditData((prev: any) => ({ ...prev, thumbnail: reader.result as string }));
        };
        img.src = reader.result as string;
      };
      reader.onerror = () => {
        console.error("Failed to read file");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRefreshPlaylistMeta = async () => {
    if (!item || !item.url) return;
    setIsRefreshingMeta(true);
    try {
      const res = await fetch(`/api/youtube-meta?url=${encodeURIComponent(item.url)}&force=true`);
      const json = await res.json();
      if (json.success && json.data) {
        const updates: any = {};
        if (json.data.title && json.data.title !== "YouTube Playlist") updates.title = json.data.title;
        if (json.data.author) updates.author = json.data.author;
        if (json.data.thumbnail) updates.thumbnail = json.data.thumbnail;
        if (json.data.pid) updates.pid = json.data.pid;
        if (json.data.vid) updates.vid = json.data.vid;
        if (json.data.count) updates.count = json.data.count;
        if (json.data.videoList) updates.videoList = json.data.videoList;
        onUpdate(item.id, updates);
        setEditData((prev: any) => ({ ...prev, ...updates }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsRefreshingMeta(false);
    }
  };

  const thumb =
    item.type === "ypl"
      ? getPlaylistThumbnail(item)
      : item.thumbnail ||
        ((item.type === "yt" || item.type === "ys") && (item as any).vid
          ? `https://img.youtube.com/vi/${(item as any).vid}/mqdefault.jpg`
          : "");
  const name = String(item.title || "Saved Item");
  const sub =
    item.type === "li"
      ? [item.author, (item as any).company, (item as any).location]
          .filter(Boolean)
          .join(" - ")
      : item.type === "email"
        ? (item as any).email || ""
        : item.type === "tw"
          ? (item as any).handle || item.author || ""
          : item.author || "";
  const ini = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0] || "")
    .slice(0, 2)
    .join("")
    .toUpperCase() || "LB";
  const btnLabel = {
    yt: "Watch on YouTube",
    ys: "Watch YouTube Short",
    ypl: "View Playlist",
    li: "View LinkedIn Profile",
    lp: "Open LinkedIn Post",
    blog: "Read Blog",
    email: "Send Email",
    tw: "Open X / Twitter Post",
    ig: "Open on Instagram",
    git: "View on GitHub",
    lab: "Launch Lab Environment",
    web: (item as any).platform ? `Launch ${(item as any).platform}` : "Visit Website",
  }[item.type] || "Open Link";

  const handlePrimaryClick = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (item.url) {
      try {
        const opened = window.open(item.url, "_blank", "noopener,noreferrer");
        if (!opened || opened.closed || typeof opened.closed === "undefined") {
          const a = document.createElement("a");
          a.href = item.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
      } catch {
        const a = document.createElement("a");
        a.href = item.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-6"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
        touchStartY.current = e.touches[0].clientY;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || touchStartY.current === null) return;
        const diffX = touchStartX.current - e.changedTouches[0].clientX;
        const diffY = e.changedTouches[0].clientY - touchStartY.current;

        // Swipe down to dismiss on mobile
        if (diffY > 90 && Math.abs(diffX) < 80) {
          onClose();
          touchStartX.current = null;
          touchStartY.current = null;
          return;
        }
        touchStartX.current = null;
        touchStartY.current = null;
      }}
    >
      {/* Backdrop overlay */}
      <div 
        className="absolute inset-0 bg-[#0E1F18]/60 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* FLOATING MOBILE CLOSE BUTTON - ALWAYS REACHABLE */}
      <button
        onClick={onClose}
        className="sm:hidden absolute top-3 right-3 z-50 w-11 h-11 rounded-full bg-[#0E1F18] hover:bg-[#0B6B4A] text-[#FFFFFF] border border-[#C9D6CC]/40 flex items-center justify-center shadow-2xl active:scale-90 transition-all cursor-pointer"
        aria-label="Close popup"
        title="Close modal"
      >
        <X className="w-6 h-6 text-[#FFFFFF]" strokeWidth={2.5} />
      </button>
      
      {/* Slide-over panel */}
      <div 
        role="dialog"
        aria-modal="true"
        aria-label={name}
        className="relative w-full max-w-2xl max-h-[92vh] bg-[#FFFFFF] text-[#0E1F18] border border-[#C9D6CC] rounded-2xl shadow-2xl flex flex-col animate-in zoom-in-95 duration-300 sm:max-w-[600px] xl:max-w-[700px] z-10 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Swipe-Down Handle */}
        <div 
          className="w-full pt-2 pb-1 flex justify-center items-center bg-[#F3F6F1] cursor-grab active:cursor-grabbing sm:hidden"
          onClick={onClose}
        >
          <div className="w-12 h-1.5 rounded-full bg-[#C9D6CC]" />
        </div>

        {/* Header - Actions & Close */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-[#C9D6CC] shrink-0 bg-[#F3F6F1] backdrop-blur-md z-20 gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
             <div className="w-8 h-8 rounded-full bg-[#0E1F18] flex items-center justify-center text-xs font-bold text-[#A3F069] border border-[#0B6B4A]/30 shrink-0">
                {ini}
             </div>
             {sub && <span className="text-xs sm:text-sm font-medium text-[#46594F] truncate">{sub}</span>}
          </div>
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {item && (
              <>
                <button
                  type="button"
                  onClick={() => toggleProgress(item.id, item.title, item.type)}
                  className={`text-xs font-semibold flex items-center gap-1.5 transition-all px-2.5 sm:px-3 py-1.5 rounded-full border cursor-pointer ${
                    completed
                      ? "bg-[#0B6B4A] text-[#FFFFFF] border-[#0B6B4A]"
                      : "bg-[#FFFFFF] text-[#0E1F18] hover:bg-[#E4ECE5] border-[#C9D6CC]"
                  }`}
                  title={completed ? "Marked as completed" : "Mark as completed"}
                >
                  <CheckCircle2 className={`w-3.5 h-3.5 ${completed ? "text-[#A3F069]" : "text-[#46594F]"}`} />
                  <span className="hidden sm:inline">{completed ? "Completed" : "Mark Complete"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleBookmark(item.id, item.title, item.type)}
                  className={`p-1.5 rounded-full border transition-all cursor-pointer ${
                    bookmarked
                      ? "bg-[#A3F069] text-[#0E1F18] border-[#0B6B4A]/30"
                      : "bg-[#FFFFFF] text-[#46594F] hover:text-[#0E1F18] hover:bg-[#E4ECE5] border-[#C9D6CC]"
                  }`}
                  title={bookmarked ? "Remove from bookmarks" : "Save to personal bookmarks"}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? "fill-current" : ""}`} />
                </button>
              </>
            )}

            {isAdmin && (
              !isEditing ? (
                <button
                  className="text-xs font-semibold text-[#0E1F18] hover:text-[#0B6B4A] flex items-center gap-1.5 transition-colors px-2.5 sm:px-3 py-1.5 rounded-full bg-[#FFFFFF] hover:bg-[#E4ECE5] border border-[#C9D6CC]"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit2 className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Edit</span>
                </button>
              ) : (
                <button
                  className="text-xs font-bold text-[#0E1F18] flex items-center gap-1.5 transition-colors px-2.5 sm:px-3 py-1.5 rounded-full bg-[#A3F069] hover:bg-[#93e458] border border-[#0B6B4A]/30"
                  onClick={handleSave}
                >
                  <Save className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Save</span>
                </button>
              )
            )}
            <div className="w-px h-5 bg-[#C9D6CC]"></div>
            
            {/* Highly clickable close button */}
            <button
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#0E1F18] hover:text-[#FFFFFF] bg-[#E4ECE5] hover:bg-[#0E1F18] border border-[#C9D6CC] transition-all cursor-pointer shrink-0"
              onClick={onClose}
              title="Close modal"
              aria-label="Close"
            >
              <X className="w-5 h-5" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col relative z-0 pb-10 bg-[#FFFFFF]">
          
          {/* Media Hero Section */}
          <div className="w-full relative bg-[#0E1F18] border-b border-[#C9D6CC] flex shrink-0 justify-center">
            {item.type === "ypl" ? (
              <iframe
                src={`https://www.youtube.com/embed/${(item as any).vid ? `${(item as any).vid}?list=${(item as any).pid || ytPlaylistId(item.url || "") || ""}` : `videoseries?list=${(item as any).pid || ytPlaylistId(item.url || "") || ""}`}`}
                className="w-full aspect-video border-0"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              ></iframe>
            ) : (item.type === "yt" || item.type === "ys") && (item as any).vid ? (
              <iframe
                src={`https://www.youtube.com/embed/${(item as any).vid}`}
                className={`w-full ${item.type === "ys" ? "max-w-[300px] aspect-[9/16] mx-auto my-6 rounded-xl shadow-2xl" : "aspect-video"} border-0`}
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              ></iframe>
            ) : item.type === "th" ? (
              <div className="w-full h-[420px] sm:h-[460px] flex justify-center bg-[#0E1F18] overflow-hidden relative">
                {extractThreadsMedia(item).length > 0 ? (
                  <ThreadsMediaCarousel
                    item={item}
                    variant="modal"
                    autoPlayVideo={false}
                    className="w-full h-full"
                  />
                ) : item.shortcode ? (
                  <iframe
                    src={`https://www.threads.net/t/${item.shortcode}/embed`}
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    scrolling="yes"
                    allow="encrypted-media"
                    className="w-full h-full absolute inset-0 bg-[#FFFFFF]"
                  />
                ) : (
                  <div className="flex items-center justify-center text-[#E4ECE5]/70 text-sm">
                    No media available
                  </div>
                )}
              </div>
            ) : item.type === "ig" && item.shortcode ? (
              <div className="w-full min-h-[400px] max-h-[600px] flex justify-center bg-[#0E1F18] overflow-hidden relative">
                 <iframe
                   src={`https://www.instagram.com/p/${item.shortcode}/embed`}
                   width="100%"
                   height="100%"
                   frameBorder="0"
                   scrolling="yes"
                   allow="encrypted-media"
                   className="w-full h-full absolute inset-0 bg-[#FFFFFF]"
                 ></iframe>
              </div>
             ) : thumb ? (
              <img
                src={thumb}
                alt=""
                className={`w-full ${item.type === "ys" ? "max-w-[300px] aspect-[9/16] mx-auto object-cover my-6 rounded-xl shadow-2xl" : item.type === "li" || item.type === "lp" ? "max-h-[350px] object-contain" : "max-h-[400px] object-cover"}`}
              />
            ) : item.type === "lab" ? (
              <div className="w-full py-12 flex flex-col items-center justify-center bg-[#E4ECE5] border-b border-[#C9D6CC] p-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-[#FFFFFF] border border-[#C9D6CC] flex items-center justify-center mb-3 shadow-sm">
                  <Terminal className="w-8 h-8 text-[#0B6B4A]" />
                </div>
                <span className="text-sm font-bold text-[#0E1F18] uppercase tracking-wider">{(item as any).platform || "Hands-on Lab"}</span>
                <span className="text-xs text-[#46594F] mt-1">Interactive DevOps & Cloud Challenge</span>
              </div>
            ) : item.type === "web" ? (
              <div className="w-full py-10 flex flex-col items-center justify-center bg-[#E4ECE5] border-b border-[#C9D6CC] p-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-[#FFFFFF] border border-[#C9D6CC] flex items-center justify-center mb-3 shadow-sm">
                  <Globe2 className="w-8 h-8 text-[#0B6B4A]" />
                </div>
                <span className="text-sm font-bold text-[#0E1F18] uppercase tracking-wider">{(item as any).platform || (item as any).domain || "Web Resource"}</span>
                <span className="text-xs text-[#46594F] mt-1">{(item as any).domain ? `Official Resource • ${(item as any).domain}` : "Interactive Web Platform"}</span>
              </div>
            ) : null}
          </div>

          {/* Form / Content Section */}
          <div className="p-6 sm:p-8 flex flex-col gap-6 w-full max-w-3xl mx-auto">
            {isEditing ? (
              <div className="flex flex-col gap-6">
                <div className="p-3.5 rounded-xl bg-[#E4ECE5] border border-[#C9D6CC] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0E1F18]">
                    <Edit2 className="w-4 h-4 text-[#0B6B4A] shrink-0" />
                    <span>Editing {itemType === "lab" ? "Hands-on Lab" : itemType.toUpperCase()} Details</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#F3F6F1] text-[#46594F] hover:text-[#0E1F18] border border-[#C9D6CC] text-xs font-medium transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      className="px-4 py-1.5 rounded-lg bg-[#A3F069] hover:bg-[#93e458] text-[#0E1F18] font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Changes
                    </button>
                  </div>
                </div>
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                    Title / Lab Name
                  </label>
                  <input
                    className="w-full text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                    value={editData.title || ""}
                    onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                    placeholder="Enter lab title..."
                  />
                </div>

                {(item.type === "lp" || item.type === "tw" || item.type === "ys" || item.type === "yt" || item.type === "ig" || item.type === "igp" || item.type === "li" || item.type === "th" || itemType === "lab") && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                      {item.type === "tw" ? "Concept Tag / Topic" : itemType === "lab" ? "Lab Category / Heading (e.g. Docker, Kubernetes, AWS)" : "Heading"}
                    </label>
                    <input
                      className="w-full text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                      value={editData.heading || ""}
                      onChange={(e) => setEditData({ ...editData, heading: e.target.value })}
                      placeholder={item.type === "tw" ? "e.g., AI, Cloud, Career" : itemType === "lab" ? "e.g., Docker, Kubernetes, Linux, Terraform" : "Heading"}
                    />
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                    URL / Link
                  </label>
                  <input
                    className="w-full text-sm font-medium text-[#0B6B4A] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                    value={editData.url || ""}
                    onChange={(e) => setEditData({ ...editData, url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                    Thumbnail (URL or Upload)
                  </label>
                  <div className="flex gap-3 items-center">
                    <input
                      className="flex-1 text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                      value={editData.thumbnail || ""}
                      onChange={(e) => setEditData({ ...editData, thumbnail: e.target.value })}
                      placeholder="Image URL..."
                    />
                    <label className="cursor-pointer flex items-center justify-center w-11 h-11 bg-[#E4ECE5] hover:bg-[#C9D6CC]/60 border border-[#C9D6CC] rounded-xl transition-colors flex-shrink-0 group">
                      <Upload className="w-4 h-4 text-[#0B6B4A] group-hover:text-[#0E1F18] transition-colors" />
                      <input type="file" accept="image/*" className="hidden" onChange={handleThumbnailUpload} />
                    </label>
                  </div>
                </div>

                {item.type === "th" && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1 flex items-center justify-between">
                      <span>Carousel Photos (One image URL per line)</span>
                      {Array.isArray(editData.images) && editData.images.length > 0 && (
                        <span className="text-[#0B6B4A] font-mono text-[10px] lowercase">
                          {editData.images.length} photos
                        </span>
                      )}
                    </label>
                    <textarea
                      rows={3}
                      className="w-full text-xs font-mono text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                      value={Array.isArray(editData.images) ? editData.images.join("\n") : (editData.images || "")}
                      onChange={(e) => setEditData({ ...editData, images: e.target.value })}
                      placeholder="https://... photo 1&#10;https://... photo 2"
                    />
                  </div>
                )}

                {item.type === "blog" && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                      Platform
                    </label>
                    <input
                      className="w-full text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                      value={editData.platform || ""}
                      onChange={(e) => setEditData({ ...editData, platform: e.target.value })}
                      placeholder="Medium, Hashnode, etc."
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {item.type !== "email" && (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                        Author / Name
                      </label>
                      <input
                        className="w-full text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                        value={editData.author || ""}
                        onChange={(e) => setEditData({ ...editData, author: e.target.value })}
                        placeholder="Author"
                      />
                    </div>
                  )}
                  {(item.type === "li" || item.type === "lp" || item.type === "email" || item.type === "tw") && (
                    <>
                      {item.type !== "tw" ? (
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                            Company
                          </label>
                          <input
                            className="w-full text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                            value={editData.company || ""}
                            onChange={(e) => setEditData({ ...editData, company: e.target.value })}
                            placeholder="Company"
                          />
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                            Twitter Handle
                          </label>
                          <input
                            className="w-full text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                            value={editData.handle || ""}
                            onChange={(e) => setEditData({ ...editData, handle: e.target.value })}
                            placeholder="@username"
                          />
                        </div>
                      )}
                      {item.type !== "email" && item.type !== "tw" && (
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                            Location
                          </label>
                          <input
                            className="w-full text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                            value={editData.location || ""}
                            onChange={(e) => setEditData({ ...editData, location: e.target.value })}
                            placeholder="Location"
                          />
                        </div>
                      )}
                    </>
                  )}
                  {item.type === "email" && (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                        Email Address
                      </label>
                      <input
                        className="w-full text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                        value={editData.email || ""}
                        onChange={(e) => setEditData({ ...editData, email: e.target.value, url: `mailto:${e.target.value}` })}
                        placeholder="Email"
                      />
                    </div>
                  )}

                  {(item.type === "lab" || item.type === "web") && (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                        Platform / Source
                      </label>
                      <input
                        className="w-full text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                        value={editData.platform || ""}
                        onChange={(e) => setEditData({ ...editData, platform: e.target.value })}
                        placeholder="Platform (e.g. KodeKloud, AWS, Kubernetes)"
                      />
                    </div>
                  )}

                  {item.type === "lab" && (
                    <>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                          Difficulty Level
                        </label>
                        <select
                          className="w-full text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] transition-all cursor-pointer"
                          value={editData.difficulty || "Hands-on"}
                          onChange={(e) => setEditData({ ...editData, difficulty: e.target.value })}
                        >
                          <option value="Hands-on">Hands-on</option>
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                          Duration
                        </label>
                        <input
                          className="w-full text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                          value={editData.duration || ""}
                          onChange={(e) => setEditData({ ...editData, duration: e.target.value })}
                          placeholder="e.g. 45 Mins, 1-2 Hours, Self-paced"
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                    Description
                  </label>
                  <textarea
                    className="w-full text-sm text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl p-4 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] min-h-[140px] resize-y transition-all placeholder-[#46594F]/60 leading-relaxed"
                    value={editData.description || ""}
                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                    placeholder="Add a detailed description..."
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-[#46594F] uppercase tracking-wider pl-1">
                    {item.type === "yt" || item.type === "ys" || item.type === "ypl"
                      ? "Topics"
                      : item.type === "li"
                        ? "Skills"
                        : "Tags"}{" "}
                    (comma separated)
                  </label>
                  <input
                    className="w-full text-sm font-medium text-[#0E1F18] bg-[#F3F6F1] border border-[#C9D6CC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#0B6B4A] focus:bg-[#FFFFFF] transition-all placeholder-[#46594F]/60"
                    value={
                      Array.isArray(
                        editData[
                          item.type === "yt" || item.type === "ys" || item.type === "ypl"
                            ? "topics"
                            : item.type === "li"
                              ? "skills"
                              : "tags"
                        ],
                      )
                        ? editData[
                            item.type === "yt" || item.type === "ys" || item.type === "ypl"
                              ? "topics"
                              : item.type === "li"
                                ? "skills"
                                : "tags"
                          ].join(", ")
                        : editData[
                            item.type === "yt" || item.type === "ys" || item.type === "ypl"
                              ? "topics"
                              : item.type === "li"
                                ? "skills"
                                : "tags"
                          ] || ""
                    }
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        [item.type === "yt" || item.type === "ys" || item.type === "ypl"
                          ? "topics"
                          : item.type === "li"
                            ? "skills"
                            : "tags"]: e.target.value,
                      })
                    }
                    placeholder="e.g. React, TypeScript, Frontend"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-6 border-t border-[#C9D6CC]">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2.5 rounded-xl bg-[#F3F6F1] hover:bg-[#E4ECE5] text-[#46594F] hover:text-[#0E1F18] border border-[#C9D6CC] text-xs font-medium transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="px-6 py-2.5 rounded-xl bg-[#A3F069] hover:bg-[#93e458] text-[#0E1F18] font-bold text-xs flex items-center gap-2 shadow-sm transition-all hover:scale-[1.02] cursor-pointer"
                  >
                    <Save className="w-4 h-4" /> Save Details
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col">
                {isAdmin && (
                  <div className="mb-5 p-3.5 rounded-xl bg-[#E4ECE5] border border-[#C9D6CC] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs font-semibold text-[#0E1F18]">
                      <Sparkles className="w-4 h-4 text-[#0B6B4A] shrink-0" />
                      <span>Admin Mode: You can edit this item's details.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#A3F069] hover:bg-[#93e458] text-[#0E1F18] font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm shrink-0 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Edit Details
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2 mb-2">
                   <span className="text-xs text-[#46594F]">{item.date}</span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0E1F18] leading-snug mb-5 tracking-tight break-words">
                  {(item as any).heading ? (
                    <span className="text-[#0B6B4A] mr-3 inline-block">
                      {(item as any).heading}
                    </span>
                  ) : null}
                  {name}
                </h1>

                {item.type === "ypl" && (
                  <div className="mb-6 p-4 rounded-2xl bg-[#F3F6F1] border border-[#C9D6CC] flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-1 rounded-md bg-[#0E1F18] text-[#A3F069] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5" /> Playlist Series
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-[#FFFFFF] text-[#0E1F18] text-xs font-semibold flex items-center gap-1.5 border border-[#C9D6CC]">
                          <ListVideo className="w-3.5 h-3.5 text-[#0B6B4A]" />
                          {(item as any).count ? `${(item as any).count} Lessons` : "Curated Series"}
                        </span>
                        {(item as any).author && (
                          <span className="px-2.5 py-1 rounded-md bg-[#E4ECE5] text-[#46594F] text-xs border border-[#C9D6CC]">
                            By {(item as any).author}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={handleRefreshPlaylistMeta}
                        disabled={isRefreshingMeta}
                        className="px-3 py-1.5 rounded-xl bg-[#FFFFFF] hover:bg-[#E4ECE5] text-xs font-semibold text-[#0E1F18] border border-[#C9D6CC] hover:border-[#0B6B4A] flex items-center gap-1.5 transition-all disabled:opacity-50"
                        title="Re-fetch playlist metadata from YouTube"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingMeta ? "animate-spin text-[#0B6B4A]" : "text-[#0B6B4A]"}`} />
                        <span>{isRefreshingMeta ? "Repairing..." : "Repair / Sync Thumbnail"}</span>
                      </button>
                    </div>

                    {/* Learning Status Selector */}
                    <div className="flex flex-wrap items-center justify-between pt-3 border-t border-[#C9D6CC] text-xs text-[#46594F] gap-2">
                      <span className="font-semibold text-[#0E1F18]">Learning Progress:</span>
                      <div className="flex items-center gap-1.5">
                        {(["not_started", "in_progress", "completed"] as const).map((st) => {
                          const isCurrent = ((item as any).progressStatus || "not_started") === st;
                          const labels: Record<string, string> = {
                            not_started: "Want to Learn",
                            in_progress: "In Progress",
                            completed: "Completed",
                          };
                          const activeColors: Record<string, string> = {
                            not_started: "bg-[#0E1F18] text-[#FFFFFF] border-[#0E1F18]",
                            in_progress: "bg-[#A3F069] text-[#0E1F18] border-[#0B6B4A]/30 font-bold",
                            completed: "bg-[#0B6B4A] text-[#FFFFFF] border-[#0B6B4A]",
                          };
                          return (
                            <button
                              key={st}
                              onClick={() => onUpdate(item.id, { progressStatus: st } as any)}
                              className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                                isCurrent
                                  ? activeColors[st]
                                  : "bg-[#FFFFFF] text-[#46594F] border-[#C9D6CC] hover:text-[#0E1F18] hover:bg-[#E4ECE5]"
                              }`}
                            >
                              {labels[st]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
                
                {item.type === "lab" && (
                  <div className="flex flex-col gap-5 mb-6">
                    {/* Platform Identity & Direct Link Header Banner */}
                    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#E4ECE5] border border-[#C9D6CC]">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#C9D6CC] flex items-center justify-center shrink-0">
                          <Terminal className="w-5 h-5 text-[#0B6B4A]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-[#0B6B4A] uppercase tracking-wider flex items-center gap-1.5">
                            <span>Interactive DevOps Lab</span>
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#0B6B4A] animate-pulse" />
                          </div>
                          <div className="text-sm font-semibold text-[#0E1F18] truncate">
                            {(item as any).platform || "Hands-on Practice"} • {(item as any).difficulty || "Hands-on"} • {(item as any).duration || "Self-paced"}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => setIsEditing(true)}
                            className="px-3 py-1.5 rounded-xl bg-[#FFFFFF] hover:bg-[#F3F6F1] text-[#0E1F18] text-xs font-semibold flex items-center gap-1.5 border border-[#C9D6CC] transition-all cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-[#0B6B4A]" /> Edit Lab Details
                          </button>
                        )}
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-1.5 rounded-xl bg-[#A3F069] hover:bg-[#93e458] text-[#0E1F18] text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm hover:scale-[1.02] shrink-0 cursor-pointer"
                          >
                            Launch Lab <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Learning Status Selector */}
                    <div className="flex flex-wrap items-center justify-between p-3.5 rounded-2xl bg-[#F3F6F1] border border-[#C9D6CC] text-xs text-[#46594F] gap-2">
                      <span className="font-semibold text-[#0E1F18] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#0B6B4A]" /> Learning Progress:
                      </span>
                      <div className="flex items-center gap-1.5">
                        {(["not_started", "in_progress", "completed"] as const).map((st) => {
                          const isCurrent = ((item as any).progressStatus || "not_started") === st;
                          const labels: Record<string, string> = {
                            not_started: "Want to Learn",
                            in_progress: "In Progress",
                            completed: "Completed",
                          };
                          const activeColors: Record<string, string> = {
                            not_started: "bg-[#0E1F18] text-[#FFFFFF] border-[#0E1F18]",
                            in_progress: "bg-[#A3F069] text-[#0E1F18] border-[#0B6B4A]/30 font-bold",
                            completed: "bg-[#0B6B4A] text-[#FFFFFF] border-[#0B6B4A]",
                          };
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => onUpdate(item.id, { progressStatus: st } as any)}
                              className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                                isCurrent
                                  ? activeColors[st]
                                  : "bg-[#FFFFFF] text-[#46594F] border-[#C9D6CC] hover:text-[#0E1F18] hover:bg-[#E4ECE5]"
                              }`}
                            >
                              {labels[st]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Lab Overview & Mission Card */}
                    <div className="p-5 rounded-2xl bg-[#F3F6F1] border border-[#C9D6CC] flex flex-col gap-3">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B6B4A]">
                        <Info className="w-4 h-4 text-[#0B6B4A]" />
                        <span>Lab Mission & Overview</span>
                      </div>
                      <p className="text-sm text-[#0E1F18] leading-relaxed font-normal whitespace-pre-wrap">
                        {item.description ? (
                          item.description
                        ) : (
                          <>
                            <strong className="text-[#0E1F18] font-semibold">{name}</strong> provides hands-on DevOps infrastructure practice on <strong className="text-[#0B6B4A]">{(item as any).platform || "the lab platform"}</strong>. Solve configuration issues, deploy manifests, and validate cloud workloads directly in an isolated sandbox environment.
                          </>
                        )}
                      </p>
                    </div>

                    {/* Hands-on Challenge Steps / Checklist */}
                    <div className="p-5 rounded-2xl bg-[#F3F6F1] border border-[#C9D6CC] flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B6B4A]">
                          <Check className="w-4 h-4 text-[#0B6B4A]" />
                          <span>Interactive Challenge Workflow</span>
                        </div>
                        <span className="text-[11px] text-[#46594F]">Check off as you solve</span>
                      </div>

                      <div className="flex flex-col gap-2 mt-1">
                        {[
                          { id: 1, text: "Launch the lab sandbox and verify CLI terminal access" },
                          { id: 2, text: "Inspect problem statement, architecture requirements, and config files" },
                          { id: 3, text: "Implement required manifests, network rules, or system configurations" },
                          { id: 4, text: "Execute tests & verification checks to ensure all assertions pass" },
                        ].map((step) => {
                          const isDone = Boolean(completedSteps[step.id]);
                          return (
                            <div
                              key={step.id}
                              onClick={() => setCompletedSteps(prev => ({ ...prev, [step.id]: !prev[step.id] }))}
                              className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                                isDone 
                                  ? "bg-[#E4ECE5] border-[#0B6B4A]/40 text-[#0E1F18]" 
                                  : "bg-[#FFFFFF] border-[#C9D6CC] text-[#0E1F18] hover:bg-[#E4ECE5]/60"
                              }`}
                            >
                              <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                isDone 
                                  ? "bg-[#0B6B4A] border-[#0B6B4A] text-[#A3F069]" 
                                  : "border-[#C9D6CC] bg-[#F3F6F1] text-transparent"
                              }`}>
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </div>
                              <span className={`text-xs leading-relaxed ${isDone ? "line-through text-[#46594F]" : ""}`}>
                                {step.text}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {item.type === "web" ? (
                  <div className="flex flex-col gap-5 mb-6">
                    {/* Platform Identity & Direct Link Header Banner */}
                    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#E4ECE5] border border-[#C9D6CC]">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#C9D6CC] flex items-center justify-center shrink-0">
                          <Globe2 className="w-5 h-5 text-[#0B6B4A]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-[#0B6B4A] uppercase tracking-wider flex items-center gap-1.5">
                            <span>Verified Resource</span>
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#0B6B4A] animate-pulse" />
                          </div>
                          <div className="text-sm font-semibold text-[#0E1F18] truncate">
                            {(item as any).platform || (item as any).domain || "Web Resource"}
                          </div>
                        </div>
                      </div>
                      {item.url && (
                        <button
                          onClick={handlePrimaryClick}
                          className="px-3.5 py-2 rounded-xl bg-[#A3F069] hover:bg-[#93e458] text-[#0E1F18] text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm hover:scale-[1.02] shrink-0"
                        >
                          Visit Site <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* "What is this website & What does it do?" Gunshot Overview Card */}
                    <div className="p-5 rounded-2xl bg-[#F3F6F1] border border-[#C9D6CC] flex flex-col gap-3">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B6B4A]">
                        <Info className="w-4 h-4 text-[#0B6B4A]" />
                        <span>About this Platform</span>
                      </div>
                      <p className="text-sm text-[#0E1F18] leading-relaxed font-normal whitespace-pre-wrap">
                        {item.description || (
                          <>
                            <strong className="text-[#0E1F18] font-semibold">{(item as any).platform || name}</strong> is an interactive web platform and curated resource for developers, engineers, and learners.
                          </>
                        )}
                      </p>
                    </div>

                    {/* Key Highlights / Why Use It */}
                    <div className="p-4 rounded-2xl bg-[#F3F6F1] border border-[#C9D6CC] flex flex-col gap-2.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#46594F] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#0B6B4A]" />
                        <span>Key Highlights & Value</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-1">
                        <div className="flex items-start gap-2.5 text-xs text-[#0E1F18] bg-[#FFFFFF] p-3 rounded-xl border border-[#C9D6CC]">
                          <Check className="w-3.5 h-3.5 text-[#0B6B4A] shrink-0 mt-0.5" />
                          <span>Direct interactive practice & real-world documentation</span>
                        </div>
                        <div className="flex items-start gap-2.5 text-xs text-[#0E1F18] bg-[#FFFFFF] p-3 rounded-xl border border-[#C9D6CC]">
                          <Check className="w-3.5 h-3.5 text-[#0B6B4A] shrink-0 mt-0.5" />
                          <span>Curated for speed, practical utility, and career growth</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  item.description && (
                    <div className="text-sm text-[#46594F] leading-relaxed mb-6 whitespace-pre-wrap font-normal bg-[#F3F6F1] p-5 rounded-2xl border border-[#C9D6CC]">
                      {item.description}
                    </div>
                  )
                )}

                <div className="flex gap-2 flex-wrap">
                  {(item.type === "yt" || item.type === "ys" || item.type === "ypl") &&
                    (item as any).duration && (
                      <div className="text-xs font-semibold text-[#0E1F18] flex items-center gap-1.5 bg-[#E4ECE5] px-3 py-1.5 rounded-lg border border-[#C9D6CC]">
                        <Clock className="w-3.5 h-3.5 text-[#0B6B4A]" />
                        {(item as any).duration}
                      </div>
                    )}
                  {(item.type === "yt" || item.type === "ys" || item.type === "ypl") &&
                    Array.isArray((item as any).topics) &&
                    (item as any).topics.length > 0 && (
                      <div className="text-xs font-semibold text-[#0E1F18] flex items-center gap-1.5 bg-[#E4ECE5] px-3 py-1.5 rounded-lg border border-[#C9D6CC]">
                        {(item as any).topics.filter(Boolean).join(", ")}
                      </div>
                    )}
                  {item.type === "li" &&
                    Array.isArray((item as any).skills) &&
                    (item as any).skills.length > 0 && (
                      <div className="text-xs font-semibold text-[#0E1F18] flex items-center gap-1.5 bg-[#E4ECE5] px-3 py-1.5 rounded-lg border border-[#C9D6CC]">
                        Skills: {(item as any).skills.filter(Boolean).join(", ")}
                      </div>
                    )}
                  {item.type === "lp" && (item as any).postType && (
                    <div className="text-xs font-semibold text-[#0E1F18] flex items-center gap-1.5 bg-[#E4ECE5] px-3 py-1.5 rounded-lg border border-[#C9D6CC]">
                      {(item as any).postType}
                    </div>
                  )}
                  {item.type === "tw" && (item as any).handle && (
                    <div className="text-xs font-semibold text-[#0B6B4A] flex items-center gap-1.5 bg-[#E4ECE5] px-3 py-1.5 rounded-lg border border-[#C9D6CC]">
                      {(item as any).handle}
                    </div>
                  )}
                  {(item.type === "li" || item.type === "lp") &&
                    (item as any).company && (
                      <div className="text-xs font-semibold text-[#0B6B4A] flex items-center gap-1.5 bg-[#E4ECE5] px-3 py-1.5 rounded-lg border border-[#C9D6CC]">
                        @ {(item as any).company}
                      </div>
                    )}
                  {(item.type === "li" || item.type === "lp") &&
                    (item as any).location && (
                      <div className="text-xs font-semibold text-[#46594F] flex items-center gap-1.5 bg-[#F3F6F1] px-3 py-1.5 rounded-lg border border-[#C9D6CC]">
                        {(item as any).location}
                      </div>
                    )}
                  {item.type === "blog" && (item as any).platform && (
                    <div className="text-xs font-semibold text-[#0E1F18] flex items-center gap-1.5 bg-[#E4ECE5] px-3 py-1.5 rounded-lg border border-[#C9D6CC]">
                      {(item as any).platform}
                    </div>
                  )}
                  {item.type === "lab" && (item as any).platform && (
                    <div className="text-xs font-semibold text-[#0B6B4A] flex items-center gap-1.5 bg-[#E4ECE5] px-3 py-1.5 rounded-lg border border-[#C9D6CC]">
                      <Terminal className="w-3.5 h-3.5" />
                      {(item as any).platform}
                    </div>
                  )}
                  {item.type === "lab" && (item as any).difficulty && (
                    <div className="text-xs font-semibold text-[#0E1F18] flex items-center gap-1.5 bg-[#A3F069] px-3 py-1.5 rounded-lg border border-[#0B6B4A]/30">
                      {(item as any).difficulty}
                    </div>
                  )}
                  {item.type === "lab" && (item as any).duration && (
                    <div className="text-xs font-semibold text-[#0B6B4A] flex items-center gap-1.5 bg-[#E4ECE5] px-3 py-1.5 rounded-lg border border-[#C9D6CC]">
                      <Clock className="w-3.5 h-3.5" />
                      {(item as any).duration}
                    </div>
                  )}
                  {item.type === "web" && ((item as any).platform || (item as any).domain) && (
                    <div className="text-xs font-semibold text-[#0B6B4A] flex items-center gap-1.5 bg-[#E4ECE5] px-3 py-1.5 rounded-lg border border-[#C9D6CC]">
                      <Globe2 className="w-3.5 h-3.5" />
                      {(item as any).platform || (item as any).domain}
                    </div>
                  )}
                  {(item.type === "lab" || item.type === "web") && Array.isArray((item as any).tags) && (item as any).tags.length > 0 && (
                    (item as any).tags.filter(Boolean).map((t: any, idx: number) => (
                      <div key={`${String(t)}-${idx}`} className="text-xs font-medium text-[#0E1F18] flex items-center gap-1 bg-[#E4ECE5] px-2.5 py-1.5 rounded-lg border border-[#C9D6CC]">
                        #{String(t)}
                      </div>
                    ))
                  )}
                  {item.url && item.type !== "li" && (
                    <a 
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-[#46594F] hover:text-[#0E1F18] flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors cursor-pointer group max-w-full bg-[#F3F6F1] border border-[#C9D6CC] hover:bg-[#E4ECE5]" 
                    >
                      <LinkIcon className="w-3.5 h-3.5 text-[#0B6B4A] transition-colors flex-shrink-0" />
                      <span className="truncate">{shortenUrl(item.url, 80)}</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-5 border-t border-[#C9D6CC] bg-[#F3F6F1] backdrop-blur-md flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0 z-20">
          {item.url ? (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 rounded-xl bg-[#A3F069] hover:bg-[#93e458] text-[#0E1F18] text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.01] shadow-sm text-center"
            >
              {btnLabel} <ExternalLink className="w-4 h-4 ml-1" />
            </a>
          ) : (
            <span className="flex-1 text-sm font-medium text-[#46594F] text-center py-3 bg-[#FFFFFF] rounded-xl border border-[#C9D6CC]">
              No link attached
            </span>
          )}
          <div className="flex gap-3 w-full sm:w-auto">
            <button
              className={`flex-1 sm:flex-none px-5 py-3 rounded-xl border text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${item.starred ? "bg-[#0E1F18] border-[#0E1F18] text-[#A3F069]" : "bg-[#FFFFFF] border-[#C9D6CC] text-[#0E1F18] hover:bg-[#E4ECE5]"}`}
              onClick={onStar}
            >
              {item.starred ? "Starred" : "Star"}
            </button>
            <button
              className="flex-1 sm:flex-none px-5 py-3 rounded-xl border border-[#C9D6CC] bg-[#FFFFFF] text-sm font-semibold text-[#0E1F18] hover:bg-[#E4ECE5] transition-all duration-300 flex items-center justify-center gap-2"
              onClick={onCopy}
            >
              Copy Link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
