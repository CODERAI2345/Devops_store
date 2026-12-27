import { getLinkedInEmbedUrl, extractTopicFromLinkedInUrl, getLabDifficultyBadge, getPlaylistThumbnail, extractThreadsShortcode } from "../utils";
import React from "react";
import { ThreadsMediaCarousel, extractThreadsMedia } from "./ThreadsMediaCarousel";
import {
  Star,
  Copy,
  Trash2,
  ExternalLink,
  PlayCircle,
  Linkedin,
  Mail,
  FileText,
  User,
  Send,
  Github,
  Globe2,
  Instagram,
  Edit2,
  Link as LinkIcon,
  Clock,
  Terminal,
  Check,
  Code2,
  Tag,
  Maximize2,
  ArrowUpRight,
  ListVideo,
  Layers,
  Sparkles,
  CheckCircle2,
  Lock,
  Film,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

interface CardProps {
  key?: React.Key;
  item: any;
  onStar: () => void;
  onDelete?: () => void;
  onCopy: () => void;
  onClick: () => void;
  onEnrich?: () => void;
}


export function LazyIframe({ src, title, className, ...props }: any) {
  const [isVisible, setIsVisible] = React.useState(false);
  const [isLoaded, setIsLoaded] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" } // Pre-load slightly before it comes into view
    );
    
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative w-full h-full ${className || ""}`}>
      {!isLoaded && (
        <div className="absolute inset-0 bg-[var(--ed-tray)] flex flex-col items-center justify-center gap-4 animate-pulse">
           <div className="w-12 h-12 rounded-full bg-[var(--ed-line)]"></div>
           <div className="w-3/4 h-4 rounded bg-[var(--ed-line)]"></div>
           <div className="w-1/2 h-4 rounded bg-[var(--ed-line)]"></div>
        </div>
      )}
      {isVisible && (
        <iframe
          src={src}
          title={title}
          onLoad={() => setIsLoaded(true)}
          className={`w-full h-full absolute inset-0 transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
          {...props}
        />
      )}
    </div>
  );
}

export const YTCard = React.memo(function YTCard({ item, onStar, onDelete, onCopy, onClick }: CardProps) {
  return (
    <div
      className="group relative overflow-hidden rounded-[1.4rem] ed-feed-card cursor-pointer flex flex-col h-full"
      onClick={onClick}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--ed-tray)]">
        {item.thumbnail ? (
          <img onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://placehold.co/600x400/E4ECE5/46594F?text=Not+Found'; }} loading="lazy"
            src={item.thumbnail}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[var(--ed-muted)]/40">
            <PlayCircle className="w-12 h-12" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
        
        {/* Center hover indicator */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/35 backdrop-blur-[1px] pointer-events-none">
          <span className="px-3.5 py-1.5 rounded-full bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] text-xs font-bold shadow-lg flex items-center gap-1.5 transform scale-95 group-hover:scale-100 transition-transform">
            <Maximize2 className="w-3.5 h-3.5" /> Pop up full post
          </span>
        </div>
        
        {/* Top actions */}
        <div className="absolute top-3 right-3 flex items-center gap-2 opacity-0 translate-y-[-10px] group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
           <button
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border shadow-sm ${item.starred ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] border-[var(--ed-line-strong)]/40" : "bg-[var(--ed-surface)]/95 text-[var(--ed-ink)] hover:bg-[var(--ed-tray)] border-[var(--ed-line)]"}`}
            onClick={(e) => {
              e.stopPropagation();
              onStar();
            }}
          >
            <Star className="w-4 h-4" fill={item.starred ? "currentColor" : "none"} />
          </button>
          <button
            className="w-8 h-8 rounded-full bg-[var(--ed-surface)]/95 flex items-center justify-center text-[var(--ed-ink)] hover:bg-[var(--ed-tray)] border border-[var(--ed-line)] shadow-sm transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onCopy();
            }}
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[var(--ed-muted)] uppercase mb-2">
           <PlayCircle className="w-3.5 h-3.5 text-[var(--ed-signal)]" /> YouTube
           <span>•</span>
           {item.date || "Just now"}
        </div>
        {item.heading && (
          <div className="text-xs font-bold text-[var(--ed-signal)] mb-1 line-clamp-1 uppercase tracking-wider">
            {item.heading}
          </div>
        )}
        <h3 className="text-sm font-semibold text-[var(--ed-ink)] leading-relaxed line-clamp-2 group-hover:text-[var(--ed-signal)] transition-colors">
          {item.title || "YouTube Video"}
        </h3>
        {item.author && (
           <div className="text-xs text-[var(--ed-muted)] mt-auto pt-3">
             {item.author}
           </div>
        )}

        {/* Action affordance footer */}
        <div className="mt-3 pt-3 border-t border-[var(--ed-line)] flex items-center justify-between text-xs text-[var(--ed-muted)] group-hover:text-[var(--ed-ink)] transition-colors">
          <span className="flex items-center gap-1.5 font-semibold text-[var(--ed-signal)]">
            <Maximize2 className="w-3.5 h-3.5" /> Pop up full video & notes
          </span>
          <span className="text-[11px] font-semibold text-[var(--ed-muted)] flex items-center gap-0.5 group-hover:text-[var(--ed-signal)] transition-colors">
            Expand <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </span>
        </div>
      </div>
    </div>
  );
});

export const YPLCard = React.memo(function YPLCard({ item, onStar, onDelete, onCopy, onClick }: CardProps) {
  const [thumb, setThumb] = React.useState(() => getPlaylistThumbnail(item));
  const [imgError, setImgError] = React.useState(false);

  // If item doesn't have a real thumbnail or has placeholder, attempt to fetch the real thumbnail from /api/youtube-meta
  React.useEffect(() => {
    const isPlaceholderOrMissing = !item.thumbnail || item.thumbnail.includes("placeholder") || item.thumbnail.includes("placehold.co");
    if (isPlaceholderOrMissing && item.url) {
      let isMounted = true;
      fetch(`/api/youtube-meta?url=${encodeURIComponent(item.url)}`)
        .then((res) => res.json())
        .then((data) => {
          if (isMounted && data.success && data.data?.thumbnail && !data.data.thumbnail.includes("placeholder")) {
            setThumb(data.data.thumbnail);
          }
        })
        .catch(() => {});
      return () => {
        isMounted = false;
      };
    } else if (item.thumbnail && !item.thumbnail.includes("placeholder")) {
      setThumb(item.thumbnail);
    }
  }, [item.url, item.thumbnail]);

  const videoCount = item.count || (item.videoList?.length ? item.videoList.length : undefined);
  const status = item.progressStatus || "not_started";

  return (
    <div className="relative group/stack h-full">
      {/* Decorative Stacked Card Deck effect for Playlists */}
      <div className="absolute -top-1.5 -right-1.5 inset-x-1.5 bottom-1.5 rounded-2xl bg-[var(--ed-tray)] border border-[var(--ed-line)] opacity-80 group-hover/stack:-top-2 group-hover/stack:-right-2 group-hover/stack:opacity-100 transition-all duration-300 pointer-events-none -z-10" />
      <div className="absolute -top-3 -right-3 inset-x-3 bottom-3 rounded-2xl bg-[var(--ed-bg)] border border-[var(--ed-line)]/80 opacity-60 group-hover/stack:-top-3.5 group-hover/stack:-right-3.5 group-hover/stack:opacity-90 transition-all duration-300 pointer-events-none -z-20" />

      <div
        className="group relative overflow-hidden rounded-[1.4rem] ed-feed-card cursor-pointer flex flex-col h-full"
        onClick={onClick}
      >
        {/* Media Thumbnail Container */}
        <div className="relative aspect-video w-full overflow-hidden bg-[var(--ed-tray)]">
          <img
            onError={(e) => {
              if (!imgError) {
                setImgError(true);
                e.currentTarget.src = getPlaylistThumbnail({ ...item, thumbnail: undefined, vid: undefined });
              }
            }}
            loading="lazy"
            src={imgError ? getPlaylistThumbnail({ ...item, thumbnail: undefined, vid: undefined }) : thumb}
            alt={item.title || "YouTube Playlist"}
            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-75 group-hover:opacity-85 transition-opacity" />

          {/* Top Left: Series / Playlist Badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
            <span className="px-2.5 py-1 rounded-full bg-black/85 text-white border border-white/15 text-[10px] font-bold tracking-wider uppercase shadow-md flex items-center gap-1">
              <Layers className="w-3 h-3" /> Playlist
            </span>
            {item.difficulty && (
              <span className="px-2 py-0.5 rounded-full bg-[var(--ed-surface)]/90 text-[var(--ed-ink)] text-[10px] font-semibold border border-[var(--ed-line)]">
                {item.difficulty}
              </span>
            )}
          </div>

          {/* Bottom Right: Video Count Badge */}
          <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-black/90 border border-[var(--ed-line-strong)]/40 text-white text-[11px] font-semibold shadow-lg flex items-center gap-1.5">
              <ListVideo className="w-3.5 h-3.5 text-[var(--ed-signal)]" />
              {videoCount ? `${videoCount} videos` : "Full Series"}
            </span>
          </div>

          {/* Center hover indicator */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/35 backdrop-blur-[1px] pointer-events-none z-20">
            <span className="px-3.5 py-1.5 rounded-full bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] text-xs font-bold shadow-xl flex items-center gap-1.5 transform scale-95 group-hover:scale-100 transition-transform">
              <Maximize2 className="w-3.5 h-3.5" /> Pop up full playlist
            </span>
          </div>

          {/* Top Right Quick Actions */}
          <div className="absolute top-3 right-3 flex items-center gap-2 opacity-0 translate-y-[-10px] group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-30">
            <button
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border shadow-sm ${item.starred ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] border-[var(--ed-line-strong)]/40" : "bg-[var(--ed-surface)]/95 text-[var(--ed-ink)] hover:bg-[var(--ed-tray)] border-[var(--ed-line)]"}`}
              onClick={(e) => {
                e.stopPropagation();
                onStar();
              }}
              title="Star playlist"
            >
              <Star className="w-4 h-4" fill={item.starred ? "currentColor" : "none"} />
            </button>
            <button
              className="w-8 h-8 rounded-full bg-[var(--ed-surface)]/95 flex items-center justify-center text-[var(--ed-ink)] hover:bg-[var(--ed-tray)] border border-[var(--ed-line)] shadow-sm transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onCopy();
              }}
              title="Copy link"
            >
              <Copy className="w-4 h-4" />
            </button>
            {onDelete && (
              <button
                className="w-8 h-8 rounded-full bg-[var(--ed-surface)]/95 flex items-center justify-center text-[var(--ed-ink)] hover:text-rose-400 hover:bg-rose-500/10 border border-[var(--ed-line)] shadow-sm transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-[11px] font-medium tracking-wider text-[var(--ed-muted)] uppercase mb-2">
              <span className="flex items-center gap-1.5 text-[var(--ed-signal)] font-semibold">
                <PlayCircle className="w-3.5 h-3.5 text-[var(--ed-signal)]" />
                {item.author || "YouTube Creator"}
              </span>
              <span>{item.date || "Curated"}</span>
            </div>

            {item.heading && (
              <div className="text-xs font-bold text-[var(--ed-signal)] mb-1 line-clamp-1 uppercase tracking-wider">
                {item.heading}
              </div>
            )}

            <h3 className="text-sm font-semibold text-[var(--ed-ink)] leading-snug line-clamp-2 group-hover:text-[var(--ed-signal)] transition-colors mb-2">
              {item.title || "YouTube Playlist"}
            </h3>

            {item.description && (
              <p className="text-xs text-[var(--ed-muted)] line-clamp-2 leading-relaxed mb-3">
                {item.description}
              </p>
            )}

            {/* Topics / Tags pills */}
            {Array.isArray(item.topics) && item.topics.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {item.topics.slice(0, 3).map((topic: string) => (
                  <span
                    key={topic}
                    className="px-2 py-0.5 rounded-md bg-[var(--ed-tray)] border border-[var(--ed-line)] text-[10px] font-medium text-[var(--ed-ink)]"
                  >
                    #{topic}
                  </span>
                ))}
                {item.topics.length > 3 && (
                  <span className="px-1.5 py-0.5 text-[10px] text-[var(--ed-muted)]">
                    +{item.topics.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Action affordance footer with Learning Status */}
          <div className="pt-3 border-t border-[var(--ed-line)] flex items-center justify-between text-xs text-[var(--ed-muted)] group-hover:text-[var(--ed-ink)] transition-colors">
            <span className="flex items-center gap-1.5 font-semibold text-[var(--ed-signal)]">
              <Maximize2 className="w-3.5 h-3.5" /> Pop up full playlist & videos
            </span>
            <div className="flex items-center gap-1 text-[11px] text-[var(--ed-muted)] group-hover:text-[var(--ed-signal)] transition-colors">
              {status === "completed" ? (
                <span className="flex items-center gap-1 text-[var(--ed-signal)] font-semibold">
                  <CheckCircle2 className="w-3 h-3" /> Done
                </span>
              ) : status === "in_progress" ? (
                <span className="flex items-center gap-1 text-[var(--ed-ink)] font-semibold">
                  <Clock className="w-3 h-3 text-[var(--ed-signal)]" /> Learning
                </span>
              ) : (
                <span className="flex items-center gap-0.5 font-semibold">
                  Playlist <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export const YSCard = React.memo(function YSCard({ item, onStar, onDelete, onCopy, onClick }: CardProps) {
  return (
    <div
      className="group relative overflow-hidden rounded-[1.4rem] ed-feed-card cursor-pointer flex flex-col h-full"
      onClick={onClick}
    >
      <div className="relative aspect-[9/16] w-full max-h-[300px] overflow-hidden bg-[var(--ed-tray)]">
        {item.thumbnail ? (
          <img onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://placehold.co/600x400/E4ECE5/46594F?text=Not+Found'; }} loading="lazy"
            src={item.thumbnail}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[var(--ed-muted)]/40">
             <PlayCircle className="w-12 h-12" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
        
        {/* Center hover indicator */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/35 backdrop-blur-[1px] pointer-events-none">
          <span className="px-3.5 py-1.5 rounded-full bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] text-xs font-bold shadow-lg flex items-center gap-1.5 transform scale-95 group-hover:scale-100 transition-transform">
            <Maximize2 className="w-3.5 h-3.5" /> Pop up short
          </span>
        </div>
        
        {/* Top actions */}
        <div className="absolute top-3 right-3 flex items-center gap-2 opacity-0 translate-y-[-10px] group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
           <button
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border shadow-sm ${item.starred ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] border-[var(--ed-line-strong)]/40" : "bg-[var(--ed-surface)]/95 text-[var(--ed-ink)] hover:bg-[var(--ed-tray)] border-[var(--ed-line)]"}`}
            onClick={(e) => {
              e.stopPropagation();
              onStar();
            }}
          >
            <Star className="w-4 h-4" fill={item.starred ? "currentColor" : "none"} />
          </button>
          <button
            className="w-8 h-8 rounded-full bg-[var(--ed-surface)]/95 flex items-center justify-center text-[var(--ed-ink)] hover:bg-[var(--ed-tray)] border border-[var(--ed-line)] shadow-sm transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onCopy();
            }}
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[var(--ed-muted)] uppercase mb-2">
           <PlayCircle className="w-3.5 h-3.5 text-[var(--ed-signal)]" /> Shorts
           <span>•</span>
           {item.date || "Just now"}
        </div>
        {item.heading && (
          <div className="text-xs font-bold text-[var(--ed-signal)] mb-1 line-clamp-1 uppercase tracking-wider">
            {item.heading}
          </div>
        )}
        <h3 className="text-sm font-semibold text-[var(--ed-ink)] leading-relaxed line-clamp-2 group-hover:text-[var(--ed-signal)] transition-colors">
          {item.title || "YouTube Short"}
        </h3>
        {item.author && (
           <div className="text-xs text-[var(--ed-muted)] mt-auto pt-3">
             {item.author}
           </div>
        )}

        {/* Action affordance footer */}
        <div className="mt-3 pt-3 border-t border-[var(--ed-line)] flex items-center justify-between text-xs text-[var(--ed-muted)] group-hover:text-[var(--ed-ink)] transition-colors">
          <span className="flex items-center gap-1.5 font-semibold text-[var(--ed-signal)]">
            <Maximize2 className="w-3.5 h-3.5" /> Pop up to watch & read details
          </span>
          <span className="text-[11px] font-semibold text-[var(--ed-muted)] flex items-center gap-0.5 group-hover:text-[var(--ed-signal)] transition-colors">
            Short <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </span>
        </div>
      </div>
    </div>
  );
});

export const LICard = React.memo(function LICard({ item, onStar, onDelete, onCopy, onClick }: CardProps) {
  return (
    <div
      className="group relative overflow-hidden rounded-[1.4rem] ed-feed-card cursor-pointer flex flex-col h-[500px]"
      onClick={onClick}
    >
      {/* Header */}
      <div className="p-3 border-b border-[var(--ed-line)] flex items-center justify-between shrink-0 bg-[var(--ed-tray)]/70">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center shrink-0">
            <Linkedin className="w-5 h-5 text-[var(--ed-signal)]" fill="currentColor" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-[var(--ed-ink)]">
              Insight
            </span>
          </div>
        </div>

        <div className="flex gap-2 items-center">
            <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors text-[var(--ed-muted)] hover:bg-[var(--ed-surface)] hover:text-[var(--ed-signal)] shrink-0"
                title="Open in LinkedIn"
            >
                <ExternalLink className="w-4 h-4" />
            </a>
            <button
                onClick={(e) => { e.stopPropagation(); onStar(); }}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${item.starred ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)]" : "text-[var(--ed-muted)] hover:bg-[var(--ed-surface)]"}`}
            >
                <Star className="w-4 h-4" fill={item.starred ? "currentColor" : "none"} />
            </button>
            <button
                onClick={(e) => { e.stopPropagation(); onCopy(); }}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors text-[var(--ed-muted)] hover:bg-[var(--ed-surface)] hover:text-[var(--ed-signal)] shrink-0"
            >
                <Copy className="w-4 h-4" />
            </button>
        </div>
      </div>
      
      {/* Profile Live Preview Layout */}
      <div className="flex-1 relative flex flex-col p-4 bg-[var(--ed-surface)]">
        <div className="flex items-start gap-3">
            {/* Profile Picture */}
            <div className="relative shrink-0">
              {item.thumbnail ? (
                <img onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://placehold.co/600x400/E4ECE5/46594F?text=Not+Found'; }} loading="lazy"
                  src={item.thumbnail}
                  alt={item.title || "Profile avatar"}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover bg-[var(--ed-tray)] border border-[var(--ed-line)]"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[var(--ed-tray)] flex items-center justify-center text-[var(--ed-signal)]">
                  <Linkedin className="w-6 h-6" />
                </div>
              )}
            </div>

            {/* Profile Name & Headline */}
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-[var(--ed-ink)] leading-tight truncate group-hover:text-[var(--ed-signal)] transition-colors">
                {item.title && item.title !== "LinkedIn Member" ? item.title : (item.author || "LinkedIn Professional")}
              </h3>
              
              {item.role ? (
                <p className="text-xs text-[var(--ed-muted)] mt-0.5 font-normal truncate">
                  {item.role}
                </p>
              ) : item.description ? (
                <p className="text-xs text-[var(--ed-muted)] mt-0.5 font-normal truncate">
                  {item.description.replace(/View.*profile on LinkedIn.*/i, "").trim()}
                </p>
              ) : (
                <p className="text-xs text-[var(--ed-muted)] italic mt-0.5 font-normal">
                  Professional Member
                </p>
              )}
              <p className="text-[11px] text-[var(--ed-muted)] mt-0.5">{item.date || "Recent"}</p>
            </div>
        </div>

        {/* Location & Company */}
        <div className="mt-3 flex flex-wrap gap-2">
          {item.company && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--ed-tray)] text-[var(--ed-ink)]">
              🏢 {item.company}
            </span>
          )}
          {item.location && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--ed-bg)] text-[var(--ed-muted)]">
              📍 {item.location}
            </span>
          )}
        </div>

        {/* About / Description */}
        {item.description && (
          <div className="mt-4 pt-4 border-t border-[var(--ed-line)]">
            <p className="text-sm text-[var(--ed-ink)] leading-relaxed font-normal line-clamp-6">
              {item.description}
            </p>
          </div>
        )}

        {/* Action affordance footer */}
        <div className="mt-auto pt-3 border-t border-[var(--ed-line)] flex items-center justify-between text-xs text-[var(--ed-signal)] transition-colors">
          <span className="flex items-center gap-1.5 font-semibold">
            <Maximize2 className="w-3.5 h-3.5" /> Pop up full profile & skills
          </span>
          <span className="text-[11px] font-semibold flex items-center gap-0.5">
            Profile <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </span>
        </div>
      </div>
    </div>
  );
});

const getCategoryStyle = (heading: string) => {
  const h = (heading || "").trim().toUpperCase();
  if (h.includes("AWS")) return { bg: "bg-[var(--ed-tray)] text-[var(--ed-signal)] border-[var(--ed-line)]", label: "🔥 AWS" };
  if (h.includes("AZURE")) return { bg: "bg-[var(--ed-tray)] text-[var(--ed-signal)] border-[var(--ed-line)]", label: "💻 Azure" };
  if (h.includes("DEVOPS")) return { bg: "bg-[var(--ed-tray)] text-[var(--ed-signal)] border-[var(--ed-line)]", label: "⚙️ DevOps" };
  if (h.includes("TERRAFORM")) return { bg: "bg-[var(--ed-tray)] text-[var(--ed-signal)] border-[var(--ed-line)]", label: "☁️ Terraform" };
  if (h.includes("LINUX")) return { bg: "bg-[var(--ed-tray)] text-[var(--ed-signal)] border-[var(--ed-line)]", label: "🐧 Linux" };
  if (h.includes("INTERVIEW")) return { bg: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line-strong)]", label: "🎯 Interview" };
  if (h.includes("CAREER") || h.includes("HIRING") || h.includes("JOB")) return { bg: "bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line-strong)]", label: "💼 Career" };
  if (h.includes("AI") || h.includes("ML") || h.includes("OPENAI") || h.includes("CHATGPT") || h.includes("GENAI")) return { bg: "bg-[var(--ed-tray)] text-[var(--ed-signal)] border-[var(--ed-line)]", label: "✨ AI" };
  if (h.includes("NETWORK")) return { bg: "bg-[var(--ed-tray)] text-[var(--ed-signal)] border-[var(--ed-line)]", label: "🌐 Networking" };
  return { bg: "bg-[var(--ed-tray)] text-[var(--ed-muted)] border-[var(--ed-line)]", label: heading || "LinkedIn Post" };
};



export const LPCard = React.memo(function LPCard({ item, onStar, onDelete, onCopy, onClick }: CardProps) {
  const embedUrl = getLinkedInEmbedUrl(item.url);
  const extractedTopic = extractTopicFromLinkedInUrl(item.url);

  return (
    <div
      className="group relative overflow-hidden rounded-[1.4rem] ed-feed-card cursor-pointer flex flex-col h-[500px]"
      onClick={onClick}
    >
      {/* Header */}
      <div className="p-3 border-b border-[var(--ed-line)] flex items-center justify-between shrink-0 bg-[var(--ed-tray)]/70">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center shrink-0">
            <Linkedin className="w-5 h-5 text-[var(--ed-signal)]" fill="currentColor" />
          </div>
          <div className="flex flex-col">
            {item.heading && (
              <span className="text-[10px] font-bold text-[var(--ed-signal)] uppercase tracking-wider truncate max-w-[200px]">
                {item.heading}
              </span>
            )}
            <span className="text-sm font-semibold text-[var(--ed-ink)] max-w-[200px] truncate">
              {item.title && item.title !== "LinkedIn Post" ? item.title : (item.heading ? "" : "LinkedIn Post")}
            </span>
          </div>
        </div>
        
        <div className="flex gap-2 items-center">
            <button
                onClick={(e) => { e.stopPropagation(); onStar(); }}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${item.starred ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)]" : "text-[var(--ed-muted)] hover:bg-[var(--ed-surface)]"}`}
            >
                <Star className="w-4 h-4" fill={item.starred ? "currentColor" : "none"} />
            </button>
            <button
                onClick={(e) => { e.stopPropagation(); onCopy(); }}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors text-[var(--ed-muted)] hover:bg-[var(--ed-surface)] hover:text-[var(--ed-signal)] shrink-0"
            >
                <Copy className="w-4 h-4" />
            </button>
        </div>
      </div>
      
      <div className="flex-1 relative bg-[var(--ed-bg)] flex flex-col">
        {embedUrl ? (
          <LazyIframe
             src={embedUrl}
             height="100%"
             width="100%"
             frameBorder="0"
             allowFullScreen
             title="Embedded post"
             className="w-full h-full absolute inset-0 bg-[var(--ed-surface)]"
             style={{ overflowY: 'auto' }}
           />
        ) : (
          <div className="absolute inset-0 p-4 overflow-y-auto custom-scrollbar flex flex-col bg-[var(--ed-surface)]">
             <div className="flex items-start gap-3 mb-3">
                 <div className="w-12 h-12 rounded-full bg-[var(--ed-tray)] flex items-center justify-center shrink-0">
                    <Linkedin className="w-6 h-6 text-[var(--ed-signal)]" />
                 </div>
                 <div className="flex flex-col">
                     <span className="text-sm font-bold text-[var(--ed-ink)] hover:text-[var(--ed-signal)] hover:underline cursor-pointer">
                        {item.title && item.title !== "LinkedIn Post" ? item.title : "LinkedIn Member"}
                     </span>
                     <span className="text-xs text-[var(--ed-muted)]">{extractedTopic || "LinkedIn Post"}</span>
                     <span className="text-[11px] text-[var(--ed-muted)] flex items-center gap-1">
                        {item.date || "Recent"} • <Globe2 className="w-3 h-3" />
                     </span>
                 </div>
             </div>

             {item.description ? (
                <p className="text-sm text-[var(--ed-ink)] leading-relaxed whitespace-pre-wrap font-normal mb-3">
                  {item.description}
                </p>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 opacity-70 space-y-2">
                   <p className="text-xs text-[var(--ed-muted)] font-normal">No text content available.</p>
                </div>
              )}

              {item.thumbnail && (
                <div className="mt-2 -mx-4 border-y border-[var(--ed-line)] bg-[var(--ed-bg)]">
                   <img onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://placehold.co/600x400/E4ECE5/46594F?text=Not+Found'; }} loading="lazy" src={item.thumbnail} alt="Post image" className="w-full h-auto max-h-64 object-contain" />
                </div>
              )}
          </div>
        )}
      </div>

      {/* Clickable footer affordance that works even if iframe captures clicks */}
      <div 
        onClick={onClick}
        className="p-2.5 px-3 bg-[var(--ed-tray)]/70 border-t border-[var(--ed-line)] flex items-center justify-between text-xs text-[var(--ed-signal)] hover:bg-[var(--ed-tray)] transition-colors cursor-pointer shrink-0 z-20"
      >
        <span className="flex items-center gap-1.5 font-semibold text-[var(--ed-ink)]">
          <Maximize2 className="w-3.5 h-3.5 text-[var(--ed-signal)]" /> Pop up to see full post & notes
        </span>
        <span className="text-[11px] font-semibold text-[var(--ed-signal)] flex items-center gap-0.5">
          Expand <ArrowUpRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
});

export const BlogCard = React.memo(function BlogCard({ item, onStar, onDelete, onCopy, onClick }: CardProps) {
  return (
    <div
      className="group relative overflow-hidden rounded-[1.4rem] ed-feed-card cursor-pointer flex flex-col shadow-sm hover:shadow-md"
      onClick={onClick}
    >
      {/* Inner Card Layer */}
      <div className="relative rounded-[14px] bg-[var(--ed-surface)] flex-1 flex flex-col overflow-hidden z-10 h-full">
        {item.thumbnail && (
          <div className="relative aspect-video w-full overflow-hidden bg-[var(--ed-tray)] border-b border-[var(--ed-line)]">
            <img 
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://placehold.co/600x400/E4ECE5/46594F?text=Not+Found'; }}  
              loading="lazy" 
              src={item.thumbnail} 
              alt="" 
              className="w-full h-full object-cover group-hover:scale-105 group-hover:opacity-90 transition-all duration-700 ease-out" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
            
            {/* Center hover indicator */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/45 backdrop-blur-[1px] pointer-events-none">
              <span className="px-3 py-1 rounded-full bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] text-xs font-bold shadow-lg flex items-center gap-1.5 transform scale-95 group-hover:scale-100 transition-transform">
                <Maximize2 className="w-3.5 h-3.5" /> Pop up full post
              </span>
            </div>
          </div>
        )}
        <div className="p-5 flex-1 flex flex-col">
          <div className="flex justify-between items-start mb-3">
            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[var(--ed-signal)] uppercase">
              <FileText className="w-3.5 h-3.5 text-[var(--ed-signal)]" /> Blog
              {item.platform && (
                <>
                  <span className="text-zinc-300">•</span>
                  <span className="text-[var(--ed-muted)]">{item.platform}</span>
                </>
              )}
            </div>
            
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${item.starred ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)]" : "text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-tray)]"}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onStar();
                }}
              >
                <Star className="w-3.5 h-3.5" fill={item.starred ? "currentColor" : "none"} />
              </button>
              <button
                className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-tray)] transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  onCopy();
                }}
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <h3 className="text-base font-semibold text-[var(--ed-ink)] leading-relaxed line-clamp-2 group-hover:text-[var(--ed-signal)] transition-colors mb-2">
            {item.title || "Blog Post"}
          </h3>
          
          {item.description && (
            <p className="text-sm text-[var(--ed-muted)] line-clamp-3 leading-relaxed font-normal mt-auto pt-2">
              {item.description}
            </p>
          )}

          {/* Action affordance footer */}
          <div className="mt-4 pt-3 border-t border-[var(--ed-line)] flex items-center justify-between text-xs text-[var(--ed-muted)] group-hover:text-[var(--ed-ink)] transition-colors">
            <span className="flex items-center gap-1.5 font-medium text-[var(--ed-signal)] group-hover:text-[var(--ed-ink)]">
              <Maximize2 className="w-3.5 h-3.5" /> Pop up to read full blog & notes
            </span>
            <span className="text-[11px] text-[var(--ed-muted)] flex items-center gap-0.5 group-hover:text-[var(--ed-ink)] transition-colors">
              Read <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

export const EmailCard = React.memo(function EmailCard({ item, onStar, onDelete, onCopy, onClick }: CardProps) {
  return (
    <div
      className="group relative overflow-hidden rounded-[1.4rem] ed-feed-card cursor-pointer flex flex-col p-5 shadow-sm hover:shadow-md"
      onClick={onClick}
    >
        <div className="flex justify-between items-start mb-4">
             <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-[var(--ed-signal)] uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--ed-signal)]"></span>
                Contact • {item.date || "Just now"}
             </div>
             
             <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
               <button
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${item.starred ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)]" : "text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-tray)]"}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onStar();
                }}
              >
                <Star className="w-3.5 h-3.5" fill={item.starred ? "currentColor" : "none"} />
              </button>
              <button
                className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-tray)] transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  onCopy();
                }}
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
        </div>

        <div className="flex flex-col gap-3">
            <div className="min-w-0 flex-1">
               <div className="flex items-center gap-3">
                 <h3 className="text-xl font-display font-bold text-[var(--ed-ink)] group-hover:text-[var(--ed-signal)] transition-colors truncate">
                    {item.title || "Company"}
                 </h3>
                 {(item as any).role && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-[var(--ed-tray)] text-[var(--ed-signal)] border border-[var(--ed-line)] shrink-0 ml-auto">
                      {(item as any).role}
                    </span>
                 )}
               </div>
               <div className="text-sm text-[var(--ed-muted)] mt-2 truncate flex items-center justify-between gap-2 font-medium">
                   <div className="flex items-center gap-2 min-w-0">
                     <Mail className="w-4 h-4 text-[var(--ed-signal)] shrink-0" />
                     <span className="truncate">{(item as any).email || item.url.replace("mailto:", "")}</span>
                   </div>
                   <button
                     className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--ed-accent)] hover:opacity-90 text-[var(--ed-accent-ink)] rounded-full text-xs font-bold transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                     onClick={(e) => {
                       e.stopPropagation();
                       window.open(item.url || `mailto:${(item as any).email}`, "_blank");
                     }}
                   >
                     Send Email <Send className="w-3 h-3" />
                   </button>
               </div>
            </div>
        </div>

        {item.description && (
            <p className="text-sm text-[var(--ed-muted)] mt-4 line-clamp-2 leading-relaxed font-normal border-t border-[var(--ed-line)] pt-4">
                {item.description}
            </p>
        )}

        {/* Action affordance footer */}
        <div className="mt-4 pt-3 border-t border-[var(--ed-line)] flex items-center justify-between text-xs text-[var(--ed-muted)] group-hover:text-[var(--ed-ink)] transition-colors">
          <span className="flex items-center gap-1.5 font-medium text-[var(--ed-signal)] group-hover:text-[var(--ed-ink)]">
            <Maximize2 className="w-3.5 h-3.5" /> Pop up details & templates
          </span>
          <span className="text-[11px] text-[var(--ed-muted)] flex items-center gap-0.5 group-hover:text-[var(--ed-ink)] transition-colors">
            Contact <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </span>
        </div>
    </div>
  );
});

export const GitCard = React.memo(function GitCard({ item, onStar, onDelete, onCopy, onClick }: CardProps) {
  // Extract owner/repo
  let repoPath = "";
  try {
    const u = new URL(item.url);
    repoPath = u.pathname.split('/').filter(Boolean).slice(0, 2).join('/');
  } catch (e) {
    repoPath = item.title || "";
  }

  const ogImageUrl = `https://opengraph.githubassets.com/1/${repoPath}`;

  const formatNum = (num: number) => {
    if (!num) return "0";
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  return (
    <div
      className="group relative h-full overflow-hidden rounded-[1.4rem] ed-feed-card cursor-pointer"
      onClick={onClick}
    >
      {/* Inner Card Layer */}
      <div className="relative rounded-[14px] bg-[var(--ed-surface)] flex flex-col overflow-hidden z-10 h-full transition-colors">
        <div className="flex justify-between items-center p-3 shrink-0 bg-[var(--ed-tray)]/70 border-b border-[var(--ed-line)]">
         <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ed-ink)]">
            <Github className="w-4 h-4 text-[var(--ed-signal)]" />
            GitHub Repository
         </div>
         
         <div className="flex items-center gap-1.5">
           <button
            className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${item.starred ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)]" : "text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-surface)]"}`}
            onClick={(e) => {
              e.stopPropagation();
              onStar();
            }}
          >
            <Star className="w-4 h-4" fill={item.starred ? "currentColor" : "none"} />
          </button>
          <button
            className="w-7 h-7 rounded-md flex items-center justify-center text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-surface)] transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onCopy();
            }}
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="w-full h-[150px] shrink-0 bg-[var(--ed-bg)] border-b border-[var(--ed-line)] relative overflow-hidden flex items-center justify-center">
         <img loading="lazy" src={ogImageUrl} alt="Repository Banner" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
         {/* Center hover indicator */}
         <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/45 backdrop-blur-[1px] pointer-events-none">
           <span className="px-3 py-1 rounded-full bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] text-xs font-bold shadow-lg flex items-center gap-1.5 transform scale-95 group-hover:scale-100 transition-transform">
             <Maximize2 className="w-3.5 h-3.5" /> Pop up full post
           </span>
         </div>
      </div>
      
      <div className="p-4 flex flex-col flex-1 overflow-hidden">
        <h3 className="text-base font-bold text-[var(--ed-ink)] truncate mb-1 group-hover:text-[var(--ed-signal)] transition-colors">
          {repoPath}
        </h3>
        
        {item.description && (
            <p className="text-sm text-[var(--ed-muted)] line-clamp-2 leading-relaxed">
                {item.description}
            </p>
        )}

        <div className="flex items-center gap-4 mt-4 text-xs font-medium text-[var(--ed-muted)]">
           {item.language && (
             <span className="flex items-center gap-1.5">
               <span className="w-2.5 h-2.5 rounded-full bg-[var(--ed-signal)]"></span>
               <span>{item.language}</span>
             </span>
           )}
           {item.stars !== undefined && (
             <span className="flex items-center gap-1 text-[var(--ed-ink)]">
               <Star className="w-4 h-4 fill-current text-[var(--ed-signal)]" />
               {formatNum(item.stars)}
             </span>
           )}
           {item.forks !== undefined && (
             <span className="flex items-center gap-1 text-[var(--ed-muted)]">
               <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path fillRule="evenodd" d="M5 3.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm0 2.122a2.25 2.25 0 10-1.5 0v.878A2.25 2.25 0 005.75 8.5h1.5v2.128a2.251 2.251 0 101.5 0V8.5h1.5a2.25 2.25 0 002.25-2.25v-.878a2.25 2.25 0 10-1.5 0v.878a.75.75 0 01-.75.75h-4.5A.75.75 0 015 6.25v-.878zm3.75 7.378a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm3-8.75a.75.75 0 100-1.5.75.75 0 000 1.5z"></path></svg>
               {formatNum(item.forks)}
             </span>
           )}
        </div>

        <div className="flex-1"></div>

        <div className="flex items-center justify-between text-xs text-[var(--ed-muted)] mt-4 mb-3">
           <span>Updated {item.date || 'recently'}</span>
           <span className="px-2.5 py-0.5 rounded-full border border-[var(--ed-line)] text-[var(--ed-signal)] bg-[var(--ed-tray)] font-medium">Public</span>
        </div>

        <a 
          href={item.url} 
          target="_blank" 
          rel="noreferrer" 
          className="w-full py-2 bg-[var(--ed-accent)] hover:bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] rounded-lg flex items-center justify-center gap-2 text-sm font-semibold transition-all shrink-0 mb-3"
          onClick={(e) => e.stopPropagation()}
        >
          View Repository <ExternalLink className="w-3.5 h-3.5" />
        </a>

        {/* Action affordance footer */}
        <div className="pt-2.5 border-t border-[var(--ed-line)] flex items-center justify-between text-xs text-[var(--ed-muted)] group-hover:text-[var(--ed-ink)] transition-colors">
          <span className="flex items-center gap-1.5 font-medium text-[var(--ed-signal)] group-hover:text-[var(--ed-ink)]">
            <Maximize2 className="w-3.5 h-3.5" /> Pop up repo details & notes
          </span>
          <span className="text-[11px] text-[var(--ed-muted)] flex items-center gap-0.5 group-hover:text-[var(--ed-ink)] transition-colors">
            Details <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </span>
        </div>
      </div>
      </div>
    </div>
  );
});
export const IGCard = React.memo(function IGCard({ item, onStar, onDelete, onCopy, onClick }: CardProps) {
  return (
    <div
      className="group relative overflow-hidden rounded-[1.4rem] ed-feed-card flex flex-col h-[500px] shadow-sm hover:shadow-md"
    >
      {/* Header */}
      <div 
        className="p-3 border-b border-[var(--ed-line)] flex items-center justify-between shrink-0 bg-[var(--ed-tray)]/70 cursor-pointer"
        onClick={onClick}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center justify-center shrink-0">
            <Instagram className="w-5 h-5 text-[var(--ed-signal)]" />
          </div>
          <div className="flex flex-col min-w-0">
            {item.heading && (
              <span className="text-[10px] font-bold text-[var(--ed-signal)] uppercase tracking-wider truncate max-w-[200px]">
                {item.heading}
              </span>
            )}
            <span className="text-sm font-semibold text-[var(--ed-ink)] max-w-[200px] truncate" title={item.title || item.heading || (item.type === "igp" ? "Instagram Post" : "Instagram Reel")}>
              {item.title && item.title !== "Instagram Post" && item.title !== "Instagram Reel" ? item.title : (item.heading ? item.heading : item.type === "igp" ? "Instagram Post" : "Instagram Reel")}
            </span>
          </div>
        </div>
        
        <div className="flex gap-1.5 items-center shrink-0">
            <button
                onClick={(e) => { e.stopPropagation(); onStar(); }}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${item.starred ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)]" : "text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-surface)]"}`}
            >
                <Star className="w-4 h-4" fill={item.starred ? "currentColor" : "none"} />
            </button>
            <button
                onClick={(e) => { e.stopPropagation(); onCopy(); }}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-surface)] shrink-0"
            >
                <Copy className="w-4 h-4" />
            </button>
 
        </div>
      </div>

      {/* Tags banner if present */}
      {Array.isArray(item.tags) && item.tags.length > 0 && (
        <div className="px-3 py-1.5 bg-[var(--ed-bg)] border-b border-[var(--ed-line)] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          <Tag className="w-3 h-3 text-[var(--ed-signal)] shrink-0" />
          {item.tags.map((tag: string, idx: number) => (
            <span
              key={idx}
              className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--ed-tray)] text-[var(--ed-signal)] font-semibold whitespace-nowrap border border-[var(--ed-line)]"
            >
              #{tag.replace(/^#/, "")}
            </span>
          ))}
        </div>
      )}
      
      <div className="flex-1 relative bg-[var(--ed-bg)] flex flex-col">
         {item.shortcode ? (
            <LazyIframe
              src={`https://www.instagram.com/p/${item.shortcode}/embed`}
              title="Instagram embed"
              className="w-full h-full absolute inset-0 bg-[var(--ed-surface)]"
              allow="encrypted-media"
            />
         ) : (
            <div className="absolute inset-0 p-4 overflow-y-auto custom-scrollbar flex flex-col" onClick={onClick}>
               {item.thumbnail && item.thumbnail !== "" ? (
                 <img onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://placehold.co/600x400/E4ECE5/46594F?text=Not+Found'; }}  loading="lazy" src={item.thumbnail} alt="Instagram content" className="w-full h-auto rounded-lg mb-4 object-contain max-h-[250px] bg-[var(--ed-surface)] border border-[var(--ed-line)]" />
               ) : null}
               <div className="text-[var(--ed-ink)] text-sm whitespace-pre-wrap leading-relaxed cursor-pointer">
                  {item.description && item.description !== "Embedded Instagram Content" && !item.description.includes("Join Threads") ? item.description : "View on Instagram"}
               </div>
               <a href={item.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="mt-4 inline-flex items-center justify-center bg-[var(--ed-accent)] hover:opacity-90 transition-opacity text-[var(--ed-accent-ink)] text-xs font-semibold px-4 py-2 rounded-full w-max">
                  Open on Instagram
               </a>
            </div>
         )}
      </div>

      {/* Clickable footer affordance */}
      <div 
        onClick={onClick}
        className="p-2.5 px-3 bg-[var(--ed-tray)]/70 border-t border-[var(--ed-line)] flex items-center justify-between text-xs text-[var(--ed-signal)] hover:bg-[var(--ed-tray)] transition-colors cursor-pointer shrink-0 z-20"
      >
        <span className="flex items-center gap-1.5 font-semibold text-[var(--ed-ink)]">
          <Maximize2 className="w-3.5 h-3.5 text-[var(--ed-signal)]" /> Pop up full post & player
        </span>
        <span className="text-[11px] font-semibold text-[var(--ed-signal)] flex items-center gap-0.5">
          Expand <ArrowUpRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
});

export const THCard = React.memo(function THCard({ item, onStar, onDelete, onCopy, onClick }: CardProps) {
  const mediaList = React.useMemo(() => extractThreadsMedia(item), [item]);
  const [showEmbed, setShowEmbed] = React.useState(false);

  const cleanDescription = React.useMemo(() => {
    if (!item.description) return "";
    if (item.description === "Embedded Threads Content" || item.description.includes("Join Threads")) return "";
    return item.description;
  }, [item.description]);

  return (
    <div
      className="group relative overflow-hidden rounded-[1.4rem] ed-feed-card cursor-pointer flex flex-col h-[520px] shadow-sm hover:shadow-md"
      onClick={onClick}
    >
      {/* Header */}
      <div className="p-3 border-b border-[var(--ed-line)] flex items-center justify-between shrink-0 bg-[var(--ed-tray)]/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center justify-center shrink-0 w-7 h-7 rounded-full bg-black/85 text-white border border-white/15 font-bold text-xs">
            @
          </div>
          <div className="flex flex-col min-w-0">
            {item.heading && (
              <span className="text-[10px] font-bold text-[var(--ed-signal)] uppercase tracking-wider truncate max-w-[180px]">
                {item.heading}
              </span>
            )}
            <span className="text-sm font-semibold text-[var(--ed-ink)] truncate max-w-[180px]">
              {item.title && item.title !== "Threads Post" ? item.title : (item.author || "Threads Post")}
            </span>
          </div>
        </div>
        
        <div className="flex gap-1.5 items-center shrink-0">
          {item.shortcode && (
            <button
              onClick={(e) => { e.stopPropagation(); setShowEmbed((v) => !v); }}
              className={`px-2 py-1 rounded text-[10px] font-semibold border transition-colors ${
                showEmbed
                  ? "bg-black/85 text-white border border-white/15 border-[var(--ed-accent)]"
                  : "bg-[var(--ed-surface)] hover:bg-[var(--ed-tray)] text-[var(--ed-ink)] border-[var(--ed-line)]"
              }`}
              title={showEmbed ? "Switch to media preview" : "Switch to embed view"}
            >
              {showEmbed ? "Media" : "Embed"}
            </button>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); onStar(); }}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${item.starred ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)]" : "text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-surface)]"}`}
            title={item.starred ? "Unstar" : "Star"}
          >
            <Star className="w-4 h-4" fill={item.starred ? "currentColor" : "none"} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onCopy(); }}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-surface)] shrink-0"
            title="Copy Link"
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {/* Media or Embed Area */}
      <div className="flex-1 relative bg-[var(--ed-accent)] flex flex-col min-h-0 overflow-hidden">
        {showEmbed && item.shortcode ? (
          <div className="w-full h-full relative">
            <LazyIframe
              src={`https://www.threads.net/t/${item.shortcode}/embed`}
              title="Threads embed"
              className="w-full h-full absolute inset-0 bg-[var(--ed-surface)]"
              allow="encrypted-media"
            />
          </div>
        ) : (
          <div className="flex-1 min-h-0 relative">
            <ThreadsMediaCarousel
              item={item}
              variant="card"
              onMediaClick={() => onClick()}
              className="w-full h-full"
            />
          </div>
        )}

        {/* Caption snippet if media is shown */}
        {cleanDescription && mediaList.length > 0 && (
          <div className="p-3 bg-[var(--ed-surface)] border-t border-[var(--ed-line)] shrink-0">
            <p className="text-xs text-[var(--ed-muted)] line-clamp-2 leading-relaxed">
              {cleanDescription}
            </p>
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div 
        onClick={onClick}
        className="px-3 py-2.5 border-t border-[var(--ed-line)] bg-[var(--ed-tray)]/70 flex items-center justify-between shrink-0 text-xs hover:bg-[var(--ed-tray)] transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-1.5 font-semibold text-[var(--ed-signal)]">
          <Maximize2 className="w-3.5 h-3.5 text-[var(--ed-signal)]" /> Pop up full thread & notes
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ed-ink)]">
          Expand <ArrowUpRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
});



export const WebCard = React.memo(function WebCard({ item, onStar, onDelete, onCopy, onClick }: CardProps) {
  let domain = "website.com";
  try {
    domain = new URL(item.url).hostname.replace(/^www\./i, "");
  } catch(e) {}
  
  const favicon = item.favicon || `https://s2.googleusercontent.com/s2/favicons?domain=${domain}&sz=128`;
  const platform = (item as any).platform || domain;
  const tags: string[] = Array.isArray((item as any).tags) ? (item as any).tags : [];
  const [imgFailed, setImgFailed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.url) {
      navigator.clipboard.writeText(item.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      if (onCopy) onCopy();
    }
  };

  const handleDirectVisit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.url) {
      window.open(item.url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div 
      key={item.id}
      onClick={onClick}
      className="group relative overflow-hidden rounded-[1.4rem] ed-feed-card cursor-pointer flex flex-col"
    >
      {/* Inner Card Layer */}
      <div className="relative rounded-[14px] bg-[var(--ed-surface)] flex flex-col justify-between overflow-hidden z-10 h-full">
        {/* Top action buttons */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-20">
          <button
            onClick={handleCopy}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all backdrop-blur-md ${copied ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)]" : "bg-[var(--ed-surface)]/90 text-[var(--ed-ink)] hover:bg-[var(--ed-surface)]"} shadow-sm border border-[var(--ed-line)]`}
            title={copied ? "Link Copied!" : "Copy website link"}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={handleDirectVisit}
            className="w-7 h-7 rounded-full flex items-center justify-center transition-all backdrop-blur-md bg-[var(--ed-surface)]/90 text-[var(--ed-ink)] hover:bg-[var(--ed-surface)] shadow-sm border border-[var(--ed-line)]"
            title="Open website in new tab"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onStar();
            }}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all backdrop-blur-md ${item.starred ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] shadow-md border border-[var(--ed-line-strong)]/30" : "bg-[var(--ed-surface)]/90 text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-surface)] shadow-sm border border-[var(--ed-line)]"}`}
            title="Star website"
          >
            <Star className="w-3.5 h-3.5" fill={item.starred ? "currentColor" : "none"} />
          </button>
        </div>

        {/* Top Banner */}
        <div className="w-full h-36 bg-[var(--ed-tray)] border-b border-[var(--ed-line)] relative flex flex-col items-center justify-center p-4 overflow-hidden">
          {item.thumbnail && !imgFailed && (
            <img 
              src={item.thumbnail} 
              alt={item.title || "Website preview"} 
              onError={() => setImgFailed(true)}
              className="w-full h-full absolute inset-0 object-cover group-hover:scale-105 transition-transform duration-500 ease-out pointer-events-none"
            />
          )}
          
          {(!item.thumbnail || imgFailed) && (
            <div className="flex flex-col items-center gap-2.5 z-10">
              <img 
                loading="lazy" 
                src={favicon} 
                alt={domain} 
                className="w-12 h-12 rounded-xl object-contain bg-[var(--ed-surface)] p-2 shadow-sm border border-[var(--ed-line)]" 
                onError={(e) => { 
                  e.currentTarget.style.display = 'none'; 
                  const next = e.currentTarget.nextElementSibling;
                  if (next) next.classList.remove('hidden'); 
                }} 
              />
              <Globe2 className="w-8 h-8 text-[var(--ed-signal)] hidden drop-shadow-sm" />
              
              <h3 className="font-bold text-[var(--ed-ink)] text-xl tracking-tight text-center line-clamp-1 px-4">
                {platform}
              </h3>
            </div>
          )}
        </div>

        {/* Body description & tags */}
        <div className="p-5 flex-1 flex flex-col justify-between bg-[var(--ed-surface)]">
          <div>
            <h3 className="font-bold text-[var(--ed-ink)] text-lg leading-tight line-clamp-1 mb-2 group-hover:text-[var(--ed-signal)] transition-colors">
              {item.title || domain}
            </h3>
            <p className="text-[13px] text-[var(--ed-muted)] line-clamp-2 leading-relaxed mb-4 font-normal">
              {item.description}
            </p>
          </div>

          <div className="flex flex-col gap-3 mt-auto">
            <div 
              onClick={handleDirectVisit}
              className="flex items-center gap-2 text-[13px] font-semibold text-[var(--ed-ink)] hover:text-[var(--ed-signal)] transition-colors w-fit cursor-pointer group/link"
              title="Open website directly"
            >
              <LinkIcon className="w-3.5 h-3.5 text-[var(--ed-signal)] group-hover/link:text-[var(--ed-ink)]" />
              <span className="truncate group-hover/link:underline">{domain}</span>
              <ExternalLink className="w-3 h-3 text-[var(--ed-muted)] group-hover/link:text-[var(--ed-signal)]" />
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-[var(--ed-line)] mt-1">
                {tags.slice(0, 3).map((t: string) => (
                  <span key={t} className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-[var(--ed-tray)] text-[var(--ed-ink)] border border-[var(--ed-line)] rounded-md">
                    {t}
                  </span>
                ))}
                {tags.length > 3 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ed-muted)] bg-[var(--ed-bg)] border border-[var(--ed-line)] rounded-md">
                    +{tags.length - 3}
                  </span>
                )}
              </div>
            )}

            {/* Action affordance footer */}
            <div className="pt-2.5 border-t border-[var(--ed-line)] flex items-center justify-between text-xs text-[var(--ed-muted)] group-hover:text-[var(--ed-ink)] transition-colors mt-1">
              <span className="flex items-center gap-1.5 font-medium text-[var(--ed-signal)] group-hover:text-[var(--ed-ink)]">
                <Maximize2 className="w-3.5 h-3.5" /> Pop up details & overview
              </span>
              <span className="text-[11px] text-[var(--ed-muted)] flex items-center gap-0.5 group-hover:text-[var(--ed-ink)] transition-colors">
                Full view <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export const LabCard = React.memo(function LabCard({ item, onStar, onDelete, onClick }: CardProps) {
  let platformName = (item as any).platform || "";
  if (!platformName) {
    try {
      const host = new URL(item.url).hostname.replace(/^www\./i, '');
      const first = host.split('.')[0];
      platformName = first.charAt(0).toUpperCase() + first.slice(1);
    } catch(e) {
      platformName = "Hands-on Lab";
    }
  }

  const tags: string[] = Array.isArray((item as any).tags) ? (item as any).tags : [];
  const duration = String((item as any).duration || "Self-paced");
  const difficulty = String((item as any).difficulty || "Hands-on").toLowerCase();
  
  let difficultyClass = "text-[var(--ed-signal)] bg-[var(--ed-tray)] border-[var(--ed-line)]";
  let difficultyLabel = "Hands-on";
  if (difficulty.includes("beginner") || difficulty.includes("intro") || difficulty.includes("easy")) {
    difficultyClass = "text-[var(--ed-ink)] bg-[var(--ed-accent)] border-[var(--ed-line-strong)]/30";
    difficultyLabel = "Beginner";
  } else if (difficulty.includes("intermediate") || difficulty.includes("medium")) {
    difficultyClass = "text-[var(--ed-signal)] bg-[var(--ed-tray)] border-[var(--ed-line-strong)]/40";
    difficultyLabel = "Intermediate";
  } else if (difficulty.includes("advanced") || difficulty.includes("hard") || difficulty.includes("expert")) {
    difficultyClass = "text-[var(--ed-accent-ink)] bg-[var(--ed-accent)] border-[var(--ed-accent)]";
    difficultyLabel = "Advanced";
  }

  const [isHovered, setIsHovered] = React.useState(false);
  const { userProgress, userBookmarks, toggleProgress, toggleBookmark } = useAuth();
  const isCompleted = Boolean(userProgress[String(item.id)]);
  const isBookmarked = Boolean(userBookmarks[String(item.id)]);

  return (
    <div 
      key={item.id}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative overflow-hidden rounded-2xl transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-1 flex flex-col bg-[var(--ed-surface)] border ${
        isHovered ? "border-[var(--ed-line-strong)]" : "border-[var(--ed-line)]"
      }`}
    >
      {/* Inner Card Layer */}
      <div className="relative rounded-[14px] bg-[var(--ed-surface)] flex-1 flex flex-col justify-between overflow-hidden z-10">
        {/* Top action buttons */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-20">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleProgress(item.id);
            }}
            className={`px-2.5 py-1 rounded-full flex items-center gap-1 text-[10px] font-bold transition-all backdrop-blur-sm ${
              isCompleted
                ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] border border-[var(--ed-line-strong)] shadow-sm"
                : "bg-[var(--ed-surface)]/90 text-[var(--ed-ink)] hover:text-[var(--ed-signal)] hover:bg-[var(--ed-surface)] border border-[var(--ed-line)]"
            }`}
            title={isCompleted ? "Marked as completed" : "Mark as completed"}
          >
            <CheckCircle2 className={`w-3 h-3 ${isCompleted ? "text-[var(--ed-signal)]" : "text-[var(--ed-muted)]"}`} />
            <span>{isCompleted ? "Done" : "Mark"}</span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleBookmark(item.id);
              onStar();
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all backdrop-blur-sm ${
              isBookmarked || item.starred 
                ? "bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] border border-[var(--ed-line-strong)]/30" 
                : "bg-[var(--ed-surface)]/90 text-[var(--ed-muted)] hover:text-[var(--ed-ink)] hover:bg-[var(--ed-surface)] border border-[var(--ed-line)]"
            }`}
            title="Bookmark Lab"
          >
            <Star className="w-4 h-4" fill={isBookmarked || item.starred ? "currentColor" : "none"} />
          </button>
        </div>

        {/* Visual Cover / Terminal Preview Banner */}
        <div className="w-full aspect-video bg-[var(--ed-tray)] relative border-b border-[var(--ed-line)] flex items-center justify-center overflow-hidden">
          {item.thumbnail ? (
            <img 
              onError={(e) => { 
                e.currentTarget.style.display = 'none'; 
                const placeholder = e.currentTarget.parentElement?.querySelector('.lab-cover-fallback') as HTMLElement;
                if (placeholder) placeholder.style.display = 'flex';
              }}  
              loading="lazy" 
              src={item.thumbnail} 
              alt={item.title || "Lab thumbnail"}
              className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500" 
            />
          ) : null}

          <div className={`lab-cover-fallback absolute inset-0 flex flex-col items-center justify-center p-6 text-center ${item.thumbnail ? 'hidden' : 'flex'}`}>
            <div className="w-14 h-14 rounded-2xl bg-[var(--ed-surface)] border border-[var(--ed-line)] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-sm">
              <Terminal className="w-7 h-7 text-[var(--ed-signal)]" />
            </div>
            <span className="text-xs font-bold text-[var(--ed-ink)] tracking-wide uppercase">{platformName}</span>
            <span className="text-[11px] text-[var(--ed-muted)] mt-1">Interactive Hands-on Lab</span>
          </div>

          {/* Floating difficulty & protection badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
            {item.isProtected && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-[var(--ed-accent)] border border-[var(--ed-line-strong)] text-[var(--ed-signal)] backdrop-blur-sm flex items-center gap-1">
                <Lock className="w-3 h-3 text-[var(--ed-signal)]" /> Protected
              </span>
            )}
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${difficultyClass}`}>
              {difficultyLabel}
            </span>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-[var(--ed-surface)]/90 border border-[var(--ed-line)] text-[var(--ed-ink)] backdrop-blur-sm">
              {platformName}
            </span>
          </div>

          {/* Center hover indicator */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/45 backdrop-blur-[1px] pointer-events-none z-10">
            <span className="px-3 py-1 rounded-full bg-[var(--ed-accent)] text-[var(--ed-accent-ink)] text-xs font-bold shadow-lg flex items-center gap-1.5 transform scale-95 group-hover:scale-100 transition-transform">
              <Maximize2 className="w-3.5 h-3.5" /> Pop up lab guide
            </span>
          </div>
        </div>

        {/* Body details */}
        <div className="p-5 flex-1 flex flex-col justify-between bg-[var(--ed-surface)]">
          <div>
            <h3 className="font-extrabold text-[var(--ed-ink)] text-lg leading-tight line-clamp-2 mb-2 group-hover:text-[var(--ed-signal)] transition-colors">
              {item.title || "Interactive Lab Course"}
            </h3>
            <p className="text-sm text-[var(--ed-muted)] line-clamp-2 leading-relaxed mb-4">
              {item.description}
            </p>
          </div>

          <div className="flex flex-col gap-3 mt-auto">
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.slice(0, 4).filter(Boolean).map((t: any, idx: number) => (
                  <span key={`${String(t)}-${idx}`} className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider bg-[var(--ed-tray)] text-[var(--ed-ink)] border border-[var(--ed-line)] rounded-md">
                    {String(t)}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between text-xs font-semibold text-[var(--ed-muted)] pt-4 border-t border-[var(--ed-line)] mt-1">
              <span className="flex items-center gap-1.5 text-[var(--ed-signal)]">
                <Clock className="w-4 h-4" />
                {duration}
              </span>
              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-1.5 text-[var(--ed-ink)] hover:text-[var(--ed-signal)] transition-colors font-bold hover:underline"
                >
                  <Terminal className="w-4 h-4 text-[var(--ed-signal)]" />
                  Start Lab <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span className="flex items-center gap-1.5 text-[var(--ed-ink)] group-hover:text-[var(--ed-signal)] transition-colors font-bold">
                  <Terminal className="w-4 h-4 text-[var(--ed-signal)]" />
                  Start Lab <ExternalLink className="w-3.5 h-3.5" />
                </span>
              )}
            </div>

            {/* Action affordance footer */}
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--ed-muted)] pt-2.5 border-t border-[var(--ed-line)] mt-1">
              <span className="flex items-center gap-1.5 font-medium text-[var(--ed-signal)] group-hover:text-[var(--ed-ink)]">
                <Maximize2 className="w-3.5 h-3.5" /> Pop up lab guide & sandbox
              </span>
              <span className="text-[11px] text-[var(--ed-muted)] flex items-center gap-0.5 group-hover:text-[var(--ed-ink)] transition-colors">
                Full view <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export { TWCard } from './TWCard';
