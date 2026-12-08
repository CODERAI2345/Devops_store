import React from "react";
import { Star, Copy, ExternalLink, Twitter, Maximize2, ArrowUpRight } from "lucide-react";
import { extractTwitterUsername, shortenUrl, getTwitterEmbedUrl } from "../utils";

export function TWCard({ item, onStar, onCopy, onClick, showToast }: any) {
  const embedUrl = getTwitterEmbedUrl(item.url);
  const handle = item.handle || extractTwitterUsername(item.url) || "@TwitterUser";

  return (
    <div
      className="group h-[500px] relative rounded-2xl bg-[#FFFFFF] border border-[#C9D6CC] hover:border-[#0B6B4A] hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col overflow-hidden"
      onClick={onClick}
    >
      {/* Header */}
      <div className="p-3 border-b border-[#C9D6CC] flex items-center justify-between shrink-0 bg-[#E4ECE5]/70">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center shrink-0">
            <Twitter className="w-5 h-5 text-[#0B6B4A]" fill="currentColor" />
          </div>
          <div className="flex flex-col">
            <span className="text-[13px] font-bold text-[#0E1F18]">
              Post
            </span>
          </div>
        </div>

        <div className="flex gap-2 items-center">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStar();
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 ${
              item.starred ? "bg-[#A3F069] text-[#0E1F18]" : "text-[#46594F] hover:bg-[#FFFFFF]"
            }`}
          >
            <Star className="w-4 h-4" fill={item.starred ? "currentColor" : "none"} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCopy();
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors text-[#46594F] hover:bg-[#FFFFFF] hover:text-[#0B6B4A] shrink-0"
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Embed or Fallback */}
      <div className="flex-1 relative bg-[#F3F6F1] flex flex-col">
        {embedUrl ? (
          <iframe
             src={embedUrl}
             height="100%"
             width="100%"
             frameBorder="0"
             allowFullScreen
             title="Embedded post"
             className="w-full h-full absolute inset-0 bg-[#FFFFFF]"
             style={{ overflowY: "auto" }}
           />
        ) : (
          <div className="absolute inset-0 p-4 overflow-y-auto custom-scrollbar flex flex-col bg-[#FFFFFF]">
            <div className="flex items-start gap-3 mb-2">
               <div className="w-10 h-10 rounded-full bg-[#E4ECE5] flex items-center justify-center shrink-0">
                 <Twitter className="w-5 h-5 text-[#0B6B4A]" />
               </div>
               <div className="flex flex-col">
                 <span className="text-[15px] font-bold text-[#0E1F18] hover:underline cursor-pointer">
                   {item.title || "X User"}
                 </span>
                 <span className="text-[14px] text-[#46594F]">{handle}</span>
               </div>
            </div>
            
            {item.description ? (
              <p className="text-[15px] text-[#0E1F18] leading-normal whitespace-pre-wrap font-normal mb-3">
                {item.description}
              </p>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 opacity-70 space-y-2">
                 <p className="text-[15px] text-[#46594F] font-normal">No text content available.</p>
              </div>
            )}
            
            <div className="text-[13px] text-[#46594F] hover:underline cursor-pointer mt-auto pt-2 border-t border-[#C9D6CC]">
               {item.date || "Just now"}
            </div>
          </div>
        )}
      </div>

      {/* Clickable footer affordance */}
      <div 
        onClick={onClick}
        className="p-2.5 px-3 bg-[#E4ECE5]/70 border-t border-[#C9D6CC] flex items-center justify-between text-xs text-[#0B6B4A] hover:bg-[#E4ECE5] transition-colors cursor-pointer shrink-0 z-20"
      >
        <span className="flex items-center gap-1.5 font-semibold text-[#0E1F18]">
          <Maximize2 className="w-3.5 h-3.5 text-[#0B6B4A]" /> Pop up to see full post & notes
        </span>
        <span className="text-[11px] font-semibold text-[#0B6B4A] flex items-center gap-0.5">
          Expand <ArrowUpRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
}
