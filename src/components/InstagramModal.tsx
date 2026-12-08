import React, { useState, useEffect, useRef } from "react";
import { Star, Copy, X, ExternalLink, Image as ImageIcon, ChevronLeft, ChevronRight, Tag, Sparkles } from "lucide-react";

export function InstagramModal({
  item,
  onClose,
  onStar,
  onCopy,
  onPrev,
  onNext,
  currentIndex,
  totalCount,
  onChangeType,
}: {
  item: any;
  onClose: () => void;
  onStar: () => void;
  onCopy: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  currentIndex?: number;
  totalCount?: number;
  onChangeType?: (newType: "ig" | "igp") => void;
}) {
  const [iframeFailed, setIframeFailed] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Keyboard navigation for sliding between posts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && onPrev) {
        onPrev();
      } else if (e.key === "ArrowRight" && onNext) {
        onNext();
      } else if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onPrev, onNext, onClose]);

  // Lock body scroll while modal is open
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  // Touch swipe support for mobile (horizontal: prev/next, vertical down: close)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const diffX = touchStartX.current - touchEndX;
    const diffY = touchEndY - touchStartY.current;

    // Swipe down to close on mobile
    if (diffY > 90 && Math.abs(diffX) < 80) {
      onClose();
      touchStartX.current = null;
      touchStartY.current = null;
      return;
    }

    // Horizontal swipe for next/prev
    if (diffX > 60 && onNext) {
      onNext(); // Swiped left -> next
    } else if (diffX < -60 && onPrev) {
      onPrev(); // Swiped right -> prev
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  if (!item) return null;

  return (
    <div 
      className="fixed inset-0 z-[200] flex items-center justify-center p-2 sm:p-6"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-[#0E1F18]/65 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* FLOATING MOBILE CLOSE BUTTON - GUARANTEED ACCESSIBLE ON EVERY MOBILE SCREEN */}
      <button
        onClick={onClose}
        className="sm:hidden absolute top-3 right-3 z-50 w-11 h-11 rounded-full bg-[#0E1F18] hover:bg-[#0B6B4A] text-[#FFFFFF] border border-[#C9D6CC]/40 flex items-center justify-center shadow-2xl active:scale-90 transition-all cursor-pointer"
        aria-label="Close popup"
        title="Close modal"
      >
        <X className="w-6 h-6 text-[#FFFFFF]" strokeWidth={2.5} />
      </button>

      {/* Floating Desktop Prev/Next Buttons */}
      {onPrev && (
        <button
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          className="hidden sm:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-[#FFFFFF] hover:bg-[#E4ECE5] border border-[#C9D6CC] items-center justify-center text-[#0E1F18] backdrop-blur-md transition-all shadow-xl hover:scale-110 active:scale-95"
          title="Previous Instagram Post (Left Arrow)"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {onNext && (
        <button
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          className="hidden sm:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-[#FFFFFF] hover:bg-[#E4ECE5] border border-[#C9D6CC] items-center justify-center text-[#0E1F18] backdrop-blur-md transition-all shadow-xl hover:scale-110 active:scale-95"
          title="Next Instagram Post (Right Arrow)"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}
      
      <div 
        role="dialog"
        aria-modal="true"
        aria-label={item.title || "Instagram Content"}
        className="relative w-full max-w-[440px] max-h-[92vh] bg-[#FFFFFF] text-[#0E1F18] border border-[#C9D6CC] rounded-2xl shadow-2xl flex flex-col animate-in zoom-in-95 duration-300 z-10 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Swipe-Down Handle */}
        <div 
          className="w-full pt-2 pb-1 flex justify-center items-center bg-[#F3F6F1] cursor-grab active:cursor-grabbing sm:hidden"
          onClick={onClose}
        >
          <div className="w-12 h-1.5 rounded-full bg-[#C9D6CC]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#C9D6CC] shrink-0 bg-[#F3F6F1] backdrop-blur-md z-20 gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
             <div className="w-8 h-8 rounded-full bg-[#0E1F18] flex items-center justify-center border border-[#0B6B4A]/30 shrink-0">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-[#A3F069]"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>
             </div>
             <div className="flex flex-col min-w-0 flex-1">
               <div className="flex items-center gap-1.5 flex-wrap">
                 <span className="text-xs sm:text-sm font-semibold text-[#0E1F18] truncate max-w-[120px] sm:max-w-[170px]" title={item.title || (item.type === "igp" ? "Instagram Post" : "Instagram Reel")}>
                   {item.title && item.title !== "Instagram Post" && item.title !== "Instagram Reel" ? item.title : (item.heading ? item.heading : (item.type === "igp" ? "Instagram Post" : "Instagram Reel"))}
                 </span>
                 {onChangeType ? (
                   <select
                     value={item.type || "ig"}
                     onChange={(e) => onChangeType(e.target.value as "ig" | "igp")}
                     className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#E4ECE5] text-[#0B6B4A] font-semibold border border-[#C9D6CC] cursor-pointer focus:outline-none"
                     title="Switch between Instagram Reel and Instagram Post"
                   >
                     <option value="ig" className="bg-[#FFFFFF] text-[#0E1F18]">Reel</option>
                     <option value="igp" className="bg-[#FFFFFF] text-[#0E1F18]">Post</option>
                   </select>
                 ) : (
                   <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#E4ECE5] text-[#0B6B4A] font-semibold border border-[#C9D6CC]">
                     {item.type === "igp" ? "Post" : "Reel"}
                   </span>
                 )}
                 {currentIndex && totalCount ? (
                   <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#FFFFFF] text-[#46594F] border border-[#C9D6CC] font-mono shrink-0">
                     {currentIndex}/{totalCount}
                   </span>
                 ) : null}
               </div>
               {item.heading && item.title && item.title !== item.heading && (
                 <span className="text-[10px] text-[#0B6B4A] font-medium truncate max-w-[130px]">{item.heading}</span>
               )}
             </div>
          </div>
          
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Mobile Prev / Next Buttons */}
            {onPrev && (
              <button
                className="sm:hidden w-7 h-7 rounded-full flex items-center justify-center text-[#0E1F18] bg-[#FFFFFF] border border-[#C9D6CC]"
                onClick={onPrev}
                title="Previous Post"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            )}
            {onNext && (
              <button
                className="sm:hidden w-7 h-7 rounded-full flex items-center justify-center text-[#0E1F18] bg-[#FFFFFF] border border-[#C9D6CC]"
                onClick={onNext}
                title="Next Post"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors border ${item.starred ? "bg-[#A3F069] text-[#0E1F18] border-[#0B6B4A]/30" : "text-[#46594F] hover:text-[#0E1F18] hover:bg-[#E4ECE5] border-[#C9D6CC] bg-[#FFFFFF]"}`}
              onClick={onStar}
              title={item.starred ? "Unstar" : "Star"}
            >
              <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill={item.starred ? "currentColor" : "none"} />
            </button>
            <button
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[#46594F] hover:text-[#0E1F18] hover:bg-[#E4ECE5] transition-colors bg-[#FFFFFF] border border-[#C9D6CC]"
              onClick={onCopy}
              title="Copy Link"
            >
              <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <div className="w-px h-5 bg-[#C9D6CC] mx-0.5"></div>
            
            {/* Standard Header Close Button - Prioritized & Highly Clickable */}
            <button
              className="w-8 h-8 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[#0E1F18] hover:text-[#FFFFFF] bg-[#E4ECE5] hover:bg-[#0E1F18] transition-all border border-[#C9D6CC] cursor-pointer shrink-0"
              onClick={onClose}
              title="Close modal"
              aria-label="Close"
            >
              <X className="w-5 h-5" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* Tags bar if item has tags */}
        {Array.isArray(item.tags) && item.tags.length > 0 && (
          <div className="px-5 py-2 bg-[#E4ECE5]/70 border-b border-[#C9D6CC] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0 z-20">
            <Tag className="w-3.5 h-3.5 text-[#0B6B4A] shrink-0" />
            {item.tags.map((tag: string, idx: number) => (
              <span
                key={idx}
                className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#FFFFFF] text-[#0B6B4A] font-medium whitespace-nowrap border border-[#C9D6CC]"
              >
                #{tag.replace(/^#/, "")}
              </span>
            ))}
          </div>
        )}

        {/* Content Container */}
        <div className="w-full flex-1 flex justify-center bg-[#F3F6F1] rounded-b-2xl overflow-hidden overflow-y-auto custom-scrollbar">
          {!iframeFailed && item.shortcode ? (
            <iframe
              key={item.shortcode}
              src={`https://www.instagram.com/p/${item.shortcode}/embed/captioned`}
              className="w-full min-h-[800px] h-[800px] border-0 bg-[#FFFFFF]"
              allow="encrypted-media"
              scrolling="yes"
              onError={() => setIframeFailed(true)}
            ></iframe>
          ) : (
             <div className="flex flex-col w-full bg-[#FFFFFF] rounded-xl border border-[#C9D6CC] overflow-hidden m-3">
                <div className="w-full relative bg-[#E4ECE5] flex items-center justify-center border-b border-[#C9D6CC] h-[400px]">
                  {item.thumbnail ? (
                    <img
                      src={item.thumbnail}
                      alt="Instagram thumbnail fallback"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <ImageIcon className="w-12 h-12 text-[#46594F]/40" />
                  )}
                </div>
                {item.description && (
                  <div className="p-5 flex flex-col gap-3 shrink-0 bg-[#FFFFFF]">
                    <p className="text-sm text-[#0E1F18] whitespace-pre-wrap leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                )}
             </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 sm:py-4 border-t border-[#C9D6CC] bg-[#F3F6F1] backdrop-blur-md flex items-center justify-between gap-2 sm:gap-3 shrink-0 z-20">
          {/* Mobile Bottom Dismiss Button */}
          <button
            onClick={onClose}
            className="sm:hidden px-3 py-2 rounded-xl bg-[#FFFFFF] text-[#0E1F18] text-xs font-semibold flex items-center gap-1.5 border border-[#C9D6CC]"
          >
            <X className="w-3.5 h-3.5" /> Close
          </button>

          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 sm:py-2.5 px-3 sm:px-4 rounded-xl bg-[#A3F069] hover:bg-[#93e458] text-[#0E1F18] text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-300 hover:scale-[1.02] shadow-sm shrink-0 ml-auto"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open on Instagram
          </a>
        </div>
      </div>
    </div>
  );
}
