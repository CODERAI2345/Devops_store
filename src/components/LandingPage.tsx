import { PipelineAnimation } from "./PipelineAnimation";
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, type MotionValue } from "motion/react";
import { LogoIcon } from './LogoIcon';
import { EmailBadge } from './EmailBadge';
import { K8sPods, Terminal, Pipeline, CloudTraffic } from './DevOpsAnimations';
import {
  AwsLogo,
  KubernetesSvg,
  DockerSvg,
  TerraformSvg,
  GithubActionsSvg,
  LinuxSvg
} from './AwsIcons';
import {
  Armchair,
  ArrowRight,
  BookOpen,
  Box,
  Cloud,
  Code2,
  Container,
  Github,
  GraduationCap,
  Heart,
  Instagram,
  Link,
  Linkedin,
  Mail,
  Menu,
  Monitor,
  Network,
  Search,
  Shield,
  Sun,
  Moon,
  Users,
  X,
  Youtube,
  FileText,
  Sparkles,
  CheckCircle2,
  Layers,
} from "lucide-react";

const domains: { name: string; icon: React.ReactNode; color: string }[] = [
  {
    name: "AWS Cloud",
    icon: <AwsLogo className="w-7 h-5" />,
    color: "from-[#0B6B4A]/25 to-[#0E1F18]/40",
  },
  {
    name: "Kubernetes",
    icon: <KubernetesSvg className="w-7 h-7" />,
    color: "from-[#0B6B4A]/25 to-[#0E1F18]/40",
  },
  {
    name: "Docker",
    icon: <DockerSvg className="w-7 h-7" />,
    color: "from-[#0B6B4A]/25 to-[#0E1F18]/40",
  },
  {
    name: "Terraform",
    icon: <TerraformSvg className="w-7 h-7" />,
    color: "from-[#0B6B4A]/25 to-[#0E1F18]/40",
  },
  {
    name: "GitHub Actions",
    icon: <GithubActionsSvg className="w-7 h-7" />,
    color: "from-[#0B6B4A]/25 to-[#0E1F18]/40",
  },
  {
    name: "Linux Systems",
    icon: <LinuxSvg className="w-7 h-7" />,
    color: "from-[#0B6B4A]/25 to-[#0E1F18]/40",
  },
  {
    name: "CI/CD Pipelines",
    icon: <span className="text-[#0B6B4A] font-black text-xl">∞</span>,
    color: "from-[#0B6B4A]/25 to-[#0E1F18]/40",
  },
  {
    name: "Monitoring",
    icon: <span className="text-[#0B6B4A] font-bold text-lg">▥</span>,
    color: "from-[#0B6B4A]/25 to-[#0E1F18]/40",
  },
  {
    name: "SRE & Reliability",
    icon: <span className="text-[#0B6B4A] font-bold text-lg">⬡</span>,
    color: "from-[#0B6B4A]/25 to-[#0E1F18]/40",
  },
  {
    name: "Cloud Security",
    icon: <Shield className="w-6 h-6 text-[#0B6B4A]" />,
    color: "from-[#0B6B4A]/25 to-[#0E1F18]/40",
  },
];

const features = [
  {
    title: "Build Your Toolkit",
    description:
      "Save tutorials, blogs, GitHub repositories, commands, and useful links in one organized place.",
    icon: BookOpen,
    color: "from-[#E4ECE5] to-[#FFFFFF]",
    iconColor: "text-[#0B6B4A]",
  },
  {
    title: "Curated by Experts",
    description:
      "Discover carefully selected tutorials and resources to grow your DevOps skills.",
    icon: GraduationCap,
    color: "from-[#E4ECE5] to-[#FFFFFF]",
    iconColor: "text-[#0B6B4A]",
  },
  {
    title: "Tools & Templates You Need",
    description:
      "Collect tools, templates, snippets, and architectures for real-world use.",
    icon: Code2,
    color: "from-[#E4ECE5] to-[#FFFFFF]",
    iconColor: "text-[#0B6B4A]",
  },
  {
    title: "Grow Together",
    description:
      "Share useful knowledge, help others, and grow together as a DevOps community.",
    icon: Users,
    color: "from-[#E4ECE5] to-[#FFFFFF]",
    iconColor: "text-[#0B6B4A]",
  },
];

const WHY_SHOWCASE_IMAGES = [
  {
    src: "/images/youtube-learning-hub.png",
    title: "YouTube Videos & Playlists",
    subtitle: "Watch DevOps tutorials & full learning playlists in one place",
    tab: "yt",
  },
  {
    src: "/images/linkedin-post-showcase.png",
    title: "LinkedIn Posts Showcase",
    subtitle: "Read complete posts, author insights & media without switching tabs",
    tab: "lp",
  },
  {
    src: "/images/instagram-explorer-dashboard.png",
    title: "Instagram Reels & Posts",
    subtitle: "Explore short reels, visual cheat sheets & practical DevOps tips",
    tab: "ig",
  },
  {
    src: "/images/x-threads-dashboard.png",
    title: "Twitter / X & Threads",
    subtitle: "Follow cloud releases, incident learnings & expert tech threads",
    tab: "th",
  },
  {
    src: "/images/github-explorer-dashboard.png",
    title: "GitHub Repository Explorer",
    subtitle: "Discover curated IaC templates, DevOps projects & open-source tools",
    tab: "git",
  },
];

interface ShowcaseSlide {
  src: string;
  title: string;
  subtitle: string;
  tab: string;
}

function StackedShowcaseCard({
  slide,
  index,
  total,
  progress,
  isLight,
  onSelect,
}: {
  slide: ShowcaseSlide;
  index: number;
  total: number;
  progress: MotionValue<number>;
  isLight: boolean;
  onSelect: (tab: string) => void;
}) {
  const isLast = index === total - 1;
  const start = index / (total - 1);
  const next = Math.min(1, (index + 1) / (total - 1));
  const targetScale = 1 - (total - 1 - index) * 0.035;

  const scale = useTransform(progress, [start, 1], [1, isLast ? 1 : targetScale]);
  const dimOpacity = useTransform(progress, [start, next], [0, isLast ? 0 : 0.28]);

  return (
    <div
      className={`sticky ${isLast ? "mb-0" : "mb-[16vh] sm:mb-[22vh]"}`}
      style={{
        top: `${96 + index * 14}px`,
        zIndex: 10 + index,
      }}
    >
      <motion.div
        style={{
          scale,
          transformOrigin: "top center",
          width: "min(100%, 720px, calc(58vh * 1.5))",
        }}
        onClick={() => onSelect(slide.tab)}
        role="button"
        tabIndex={0}
        aria-label={`Open ${slide.title} in DevOps Store`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(slide.tab);
          }
        }}
        className={`relative mx-auto cursor-pointer overflow-hidden rounded-2xl sm:rounded-3xl border transition-shadow duration-300 ${
          isLight
            ? "border-[#C9D6CC] bg-[#0E1F18] shadow-[0_24px_60px_-15px_rgba(14,31,24,0.3)] hover:border-[#0B6B4A]"
            : "border-[#C9D6CC]/25 bg-[#0E1F18] shadow-[0_28px_70px_-12px_rgba(0,0,0,0.65)] hover:border-[#A3F069]"
        }`}
      >
        <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#0E1F18]">
          <img
            src={slide.src}
            alt={slide.title}
            width={1536}
            height={1024}
            loading={index === 0 ? "eager" : "lazy"}
            decoding="async"
            className="block h-full w-full object-cover"
          />
          <motion.div
            style={{ opacity: dimOpacity }}
            className="pointer-events-none absolute inset-0 bg-[#0E1F18]"
          />
        </div>
      </motion.div>
    </div>
  );
}

function StackedShowcaseDeck({
  slides,
  isLight,
  onSelect,
}: {
  slides: ShowcaseSlide[];
  isLight: boolean;
  onSelect: (tab: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <div ref={containerRef} className="relative mb-4 pt-2">
      {slides.map((slide, index) => (
        <StackedShowcaseCard
          key={slide.src}
          slide={slide}
          index={index}
          total={slides.length}
          progress={scrollYProgress}
          isLight={isLight}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

type OverviewCardItem = {
  num: string;
  category: string;
  statement: string;
  hasDualButtons?: boolean;
  onClick: () => void;
};

function TypewriterCard({ statement, isActive }: { statement: string; isActive: boolean }) {
  const [currentText, setCurrentText] = useState("");
  const [typingSpeed] = useState(30);

  useEffect(() => {
    if (!isActive) return;
    if (currentText.length < statement.length) {
      const timer = setTimeout(() => {
        setCurrentText(statement.substring(0, currentText.length + 1));
      }, typingSpeed);
      return () => clearTimeout(timer);
    }
  }, [currentText, statement, typingSpeed, isActive]);

  return (
    <div className="h-[52px] sm:h-[60px] flex items-center">
      <p className="text-base sm:text-lg font-normal tracking-tight leading-snug text-white/95">
        {currentText}
        {currentText.length < statement.length && (
          <span className="inline-block w-2 h-5 bg-[#A3F069] ml-1 animate-pulse align-middle" />
        )}
      </p>
    </div>
  );
}

const sideContexts = [
  "Multi-AZ Packet Flow • Route 53 • VPC",
  "Terraform Modules • Helm • GitOps",
  "CKA / CKS Prep • Live Debugging",
  "Recruiters • SRE & DevOps Talent",
  "Post-Mortems • Grafana • Zero-Trust",
  "kubectl One-Liners • Docker Diagnostics",
  "Topology Infographics • Daily Insights"
];

function AlternatingOverviewCards({
  cards,
  onBrowseTab,
  isLight,
}: {
  cards: OverviewCardItem[];
  onBrowseTab: (tab: string) => void;
  isLight: boolean;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(1); // Initially only 1st card visible

  useEffect(() => {
    const handleScroll = () => {
      const container = listRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      const totalHeight = rect.height || 1;
      const scrolled = windowHeight - rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / (totalHeight + windowHeight * 0.2)));

      const newCount = Math.min(cards.length, Math.max(1, Math.floor(progress * cards.length) + 1));
      setVisibleCount((prev) => (newCount > prev ? newCount : prev));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [cards.length]);

  return (
    <div ref={listRef} className="mx-auto max-w-[1040px] flex flex-col gap-6 sm:gap-8">
      {cards.map((card, index) => {
        const isOdd = (index + 1) % 2 === 1;
        const isVisible = index < visibleCount;
        const sideHint = sideContexts[index % sideContexts.length];

        return (
          <div
            key={card.num}
            className={`w-full flex flex-col lg:flex-row items-center gap-6 sm:gap-10 ${
              isOdd ? "lg:flex-row" : "lg:flex-row-reverse"
            }`}
          >
            {/* The Compact Card */}
            <article
              onClick={card.onClick}
              className={`group relative cursor-pointer overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-br from-[#7C3AED]/85 via-[#5B21B6]/88 to-[#4318A8]/92 p-5 sm:p-6 text-white backdrop-blur-xl shadow-[0_18px_45px_-12px_rgba(91,33,182,0.4)] hover:border-white/40 hover:shadow-[0_24px_55px_-10px_rgba(109,40,217,0.5)] w-full max-w-[460px] transition-all duration-700 ease-out shrink-0 ${
                isVisible
                  ? "opacity-100 translate-y-0 translate-x-0"
                  : isOdd
                  ? "opacity-0 translate-y-12 -translate-x-12 pointer-events-none"
                  : "opacity-0 translate-y-12 translate-x-12 pointer-events-none"
              }`}
            >
              {/* Subtle inner glass sheen */}
              <div className="pointer-events-none absolute -top-16 -left-12 h-40 w-40 rounded-full bg-white/12 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-16 -right-10 h-40 w-40 rounded-full bg-[#A855F7]/25 blur-2xl" />

              <div className="relative z-10">
                {/* Top header row */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] sm:text-xs font-mono font-medium uppercase tracking-[0.18em] text-white/75">
                    {card.num} — {card.category}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {card.hasDualButtons && (
                      <>
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            onBrowseTab('ypl');
                          }}
                          className="rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#4C1D95] cursor-pointer"
                        >
                          Playlists
                        </span>
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            onBrowseTab('yt');
                          }}
                          className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur-md transition-colors hover:bg-white/25 cursor-pointer"
                        >
                          Videos
                        </span>
                      </>
                    )}
                    <ArrowRight
                      size={16}
                      className="text-white/75 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white"
                    />
                  </div>
                </div>

                {/* Typewriter Text Area */}
                <TypewriterCard statement={card.statement} isActive={isVisible} />
              </div>
            </article>

            {/* Beside Space Context Panel / Engineering Tagline */}
            <div
              className={`hidden lg:flex flex-col justify-center max-w-[340px] px-4 transition-all duration-700 ease-out ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              } ${isOdd ? "text-left" : "text-right items-end"}`}
            >
              <div className="flex items-center gap-2 mb-1.5 text-xs font-mono uppercase tracking-widest text-[#0B6B4A] dark:text-[#A3F069]">
                <Sparkles size={13} /> Context Archive
              </div>
              <p className={`text-sm leading-relaxed font-medium ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>
                {sideHint}
              </p>
              <button
                onClick={card.onClick}
                className={`mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  isLight ? "text-[#0B6B4A] hover:text-[#084f36]" : "text-[#A3F069] hover:text-[#b8f588]"
                }`}
              >
                Explore collection <ArrowRight size={14} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function FadeIn({ children, className = "", delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}


function StaggerContainer({ children, className = "", delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: delay } }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function StaggerItem({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const HERO_ROTATING_WORDS = ["Engineers", "Architects", "Builders", "Specialists", "Practitioners"];

export function WordScrollFade({
  words = HERO_ROTATING_WORDS,
  duration = 2600,
  className = "",
  isLight = false,
}: {
  words?: string[];
  duration?: number;
  className?: string;
  isLight?: boolean;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, duration);
    return () => clearInterval(interval);
  }, [words.length, duration]);

  return (
    <span className={`inline-block relative overflow-hidden align-baseline ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={words[index]}
          initial={{ opacity: 0, y: 22, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -22, filter: "blur(4px)" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={`inline-block underline decoration-2 underline-offset-8 ${
            isLight
              ? "text-[#0B6B4A] decoration-[#A3F069]"
              : "text-[#A3F069] decoration-[#0B6B4A]"
          }`}
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function LandingPage({ setView, onSelectTab }: { setView: (v: string) => void; onSelectTab?: (tab: string) => void }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('landing_theme');
      if (saved === 'dark') return 'dark';
    }
    return 'light'; // Default to white background with violet theme
  });
  const isLight = theme === 'light';

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem('landing_theme', next);
    }
  };

  const [mobileMenu, setMobileMenu] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterFeedback, setNewsletterFeedback] = useState<{ msg: string; err?: boolean } | null>(null);

  const handleBrowseLibrary = (targetTab: string = '') => {
    if (targetTab && onSelectTab) {
      onSelectTab(targetTab);
    }
    setView('feed');
  };

  // Close mobile menu on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenu) {
        setMobileMenu(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenu]);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNewsletterFeedback({ msg: "Please enter a valid email address.", err: true });
      setTimeout(() => setNewsletterFeedback(null), 3500);
      return;
    }
    setNewsletterFeedback({ msg: "Thanks for subscribing to DevOps updates!", err: false });
    setNewsletterEmail("");
    setTimeout(() => setNewsletterFeedback(null), 4000);
  };

  return (
    <main className={`min-h-screen overflow-x-clip transition-colors duration-300 relative ${
      isLight ? "bg-[#F3F6F1] text-[#0E1F18]" : "bg-[#0E1F18] text-[#F3F6F1]"
    }`}>
      {/* Light Background Subtle Sage & Evergreen Accents */}
      {isLight && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(#0B6B4A_0.7px,transparent_0.7px)] [background-size:28px_28px] opacity-[0.06]" />
          <div className="absolute -top-32 right-0 w-[520px] h-[520px] bg-gradient-to-br from-[#E4ECE5] via-[#A3F069]/15 to-transparent rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/3 -left-32 w-[480px] h-[480px] bg-gradient-to-tr from-[#E4ECE5] via-[#0B6B4A]/8 to-transparent rounded-full blur-3xl pointer-events-none" />
        </div>
      )}

      {/* ================= NAVBAR ================= */}
      <header className={`sticky top-0 z-50 transition-colors border-b backdrop-blur-xl ${
        isLight
          ? "bg-[#FFFFFF]/90 border-[#C9D6CC] shadow-[0_2px_12px_rgba(14,31,24,0.04)]"
          : "border-[#C9D6CC]/15 bg-[#0E1F18]/92"
      }`}>
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:py-5">
          <a href="#" className="flex items-center gap-3">
            <div>
              <h1 className={`text-xl font-bold tracking-tight ${isLight ? "text-[#0E1F18]" : "text-[#FFFFFF]"}`}>
                DevOps <span className={isLight ? "text-[#0B6B4A] font-extrabold" : "text-[#A3F069]"}>Store</span>
              </h1>
              <p className={`text-xs font-medium ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>
                Free Engineering & Cloud Knowledge Hub
              </p>
            </div>
          </a>

          <div className={`hidden items-center gap-7 text-sm font-medium md:flex ${isLight ? "text-[#46594F]" : "text-[#E4ECE5]"}`}>
            <a href="#domains" className={`transition-colors ${isLight ? "hover:text-[#0B6B4A]" : "hover:text-[#A3F069]"}`}>
              Domains
            </a>
            <a href="#overview" className={`transition-colors ${isLight ? "hover:text-[#0B6B4A]" : "hover:text-[#A3F069]"}`}>
              What's Inside
            </a>
            <a href="#learn" className={`transition-colors ${isLight ? "hover:text-[#0B6B4A]" : "hover:text-[#A3F069]"}`}>
              Why DevOps Store
            </a>
            <a href="#architecture" className={`transition-colors ${isLight ? "hover:text-[#0B6B4A]" : "hover:text-[#A3F069]"}`}>
              AWS Architecture
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              type="button"
              title={isLight ? "Switch to Deep Forest Dark Mode" : "Switch to Soft Sage Light Mode"}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                isLight
                  ? "bg-[#E4ECE5] hover:bg-[#d8e4da] text-[#0E1F18] border-[#C9D6CC]"
                  : "bg-[#163026] hover:bg-[#1e3d31] text-[#F3F6F1] border-[#C9D6CC]/25"
              }`}
            >
              {isLight ? (
                <>
                  <Moon size={14} className="text-[#0B6B4A]" />
                  <span>Dark</span>
                </>
              ) : (
                <>
                  <Sun size={14} className="text-[#A3F069]" />
                  <span>Light</span>
                </>
              )}
            </button>

            <EmailBadge isLight={isLight} />

            <button
              onClick={() => handleBrowseLibrary()}
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 sm:py-3 text-sm font-bold transition cursor-pointer bg-[#A3F069] hover:bg-[#93e358] text-[#0E1F18] border border-[#0B6B4A]/20 shadow-sm"
            >
              Browse Free Library <ArrowRight size={16} className="text-[#0E1F18]" />
            </button>
          </div>

          <div className="md:hidden flex items-center gap-2">
            {/* Mobile Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              type="button"
              title="Toggle Theme"
              className={`p-2 rounded-lg border transition-colors ${
                isLight ? "bg-[#E4ECE5] border-[#C9D6CC] text-[#0E1F18]" : "bg-[#163026] border-[#C9D6CC]/25 text-[#F3F6F1]"
              }`}
            >
              {isLight ? <Moon size={18} className="text-[#0B6B4A]" /> : <Sun size={18} className="text-[#A3F069]" />}
            </button>
            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle mobile menu"
              className={`p-2 transition-colors ${isLight ? "text-[#0E1F18] hover:text-[#0B6B4A]" : "text-[#F3F6F1] hover:text-[#A3F069]"}`}
            >
              {mobileMenu ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </nav>

        {mobileMenu && (
          <div className={`border-t px-6 py-6 md:hidden animate-in fade-in slide-in-from-top-4 duration-200 ${
            isLight ? "border-[#C9D6CC] bg-[#FFFFFF] text-[#0E1F18]" : "border-[#C9D6CC]/15 bg-[#0E1F18] text-[#F3F6F1]"
          }`}>
            <div className="flex flex-col gap-5">
              <div className={`pb-3 border-b flex items-center justify-between ${isLight ? "border-[#E4ECE5]" : "border-white/10"}`}>
                <span className={`text-xs uppercase tracking-wider ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>Your Email</span>
                <EmailBadge isLight={isLight} />
              </div>
              <a href="#domains" onClick={() => setMobileMenu(false)} className={`transition-colors ${isLight ? "hover:text-[#0B6B4A]" : "hover:text-[#A3F069]"}`}>Domains</a>
              <a href="#overview" onClick={() => setMobileMenu(false)} className={`transition-colors ${isLight ? "hover:text-[#0B6B4A]" : "hover:text-[#A3F069]"}`}>What's Inside</a>
              <a href="#learn" onClick={() => setMobileMenu(false)} className={`transition-colors ${isLight ? "hover:text-[#0B6B4A]" : "hover:text-[#A3F069]"}`}>Why DevOps Store</a>
              <a href="#architecture" onClick={() => setMobileMenu(false)} className={`transition-colors ${isLight ? "hover:text-[#0B6B4A]" : "hover:text-[#A3F069]"}`}>AWS Architecture</a>
              <button
                onClick={() => {
                  setMobileMenu(false);
                  handleBrowseLibrary();
                }}
                className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#A3F069] hover:bg-[#93e358] px-5 py-3 text-sm font-bold text-[#0E1F18] transition border border-[#0B6B4A]/20 shadow-sm cursor-pointer"
              >
                Browse Free Library <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden">
        <FadeIn>
        <div className={`absolute left-0 top-0 h-[600px] w-full ${
          isLight
            ? "bg-[radial-gradient(circle_at_85%_25%,rgba(163,240,105,0.22),transparent_38%),radial-gradient(circle_at_30%_30%,rgba(11,107,74,0.08),transparent_40%)]"
            : "bg-[radial-gradient(circle_at_85%_25%,rgba(163,240,105,0.14),transparent_32%),radial-gradient(circle_at_40%_30%,rgba(11,107,74,0.28),transparent_38%)]"
        }`} />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 sm:py-24 lg:grid-cols-2">
          
          {/* LEFT */}
          <StaggerContainer>
            <StaggerItem className={`mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs md:text-sm font-semibold ${
              isLight
                ? "border-[#C9D6CC] bg-[#E4ECE5] text-[#0B6B4A]"
                : "border-[#0B6B4A] bg-[#163026] text-[#A3F069]"
            }`}>
              <Sparkles size={15} className={isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"} />
              100% Free Curated DevOps & Cloud Resource Library
            </StaggerItem>

            <StaggerItem className={`max-w-4xl text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.1] tracking-tight ${
              isLight ? "text-[#0E1F18]" : "text-[#FFFFFF]"
            }`}>
              <span>The Complete Knowledge Hub for</span>
              <br />
              <span className={`inline-block mt-2 ${
                isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"
              }`}>
                DevOps & Cloud{" "}
              </span>{" "}
              <WordScrollFade isLight={isLight} words={["Engineers", "Architects", "Builders", "Specialists", "Practitioners"]} />
            </StaggerItem>

            <StaggerItem>
              <div className={`mt-6 max-w-xl space-y-3 text-base sm:text-lg leading-relaxed ${
                isLight ? "text-[#46594F] font-normal" : "text-[#C9D6CC]"
              }`}>
                <p>Stop opening dozens of tabs just to learn DevOps.</p>
                <p>
                  DevOps Store brings together hand-picked YouTube videos, GitHub repositories, LinkedIn posts, Instagram content, blogs, talks, tools, and learning resources in one place, so you can spend less time searching and more time building.
                </p>
              </div>
            </StaggerItem>

            <StaggerItem className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={() => handleBrowseLibrary()}
                className="flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold bg-[#A3F069] hover:bg-[#93e358] text-[#0E1F18] border border-[#0B6B4A]/20 transition-all duration-200 hover:-translate-y-0.5 shadow-md cursor-pointer"
              >
                Browse Free Library <ArrowRight size={16} className="text-[#0E1F18]" />
              </button>
            </StaggerItem>

            <StaggerItem>
              <div className={`mt-8 flex flex-wrap items-center gap-y-3 gap-x-6 text-xs sm:text-sm ${
                isLight ? "text-[#46594F]" : "text-[#C9D6CC]"
              }`}>
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 size={16} className={isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"} />
                  Curated & Verified
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 size={16} className={isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"} />
                  Free & Open Access
                </span>
              </div>
            </StaggerItem>
          </StaggerContainer>

          {/* RIGHT WORKSPACE */}
          <div className="relative">
            <div className={`absolute -inset-10 rounded-full blur-3xl ${
              isLight ? "bg-gradient-to-r from-[#0B6B4A]/15 to-[#A3F069]/20" : "bg-gradient-to-r from-[#0B6B4A]/30 to-[#A3F069]/15"
            }`} />

            <div className="relative mx-auto w-full max-w-[420px]">
              <CloudTraffic />
            </div>
          </div>
        </div>
        </FadeIn>
      </section>

      {/* ================= 30-SECOND OVERVIEW: WHAT IS THIS WEBSITE? ================= */}
      <section id="overview" className={`relative border-t border-b py-20 scroll-mt-20 overflow-hidden transition-colors ${
        isLight ? "border-[#C9D6CC] bg-[#E4ECE5]" : "border-[#C9D6CC]/15 bg-[#12261e]"
      }`}>
        {/* Soft atmospheric depth orbs behind the frosted purple glass cards */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#7C3AED]/18 blur-3xl" />
          <div className="absolute top-1/2 right-1/6 h-80 w-80 rounded-full bg-[#4F46E5]/18 blur-3xl" />
          <div className="absolute -bottom-24 left-1/6 h-96 w-96 rounded-full bg-[#6D28D9]/18 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-3 border ${
                isLight
                  ? "bg-[#FFFFFF] text-[#0B6B4A] border-[#C9D6CC]"
                  : "bg-[#0E1F18] border-[#0B6B4A] text-[#A3F069]"
              }`}>
                <Sparkles className="w-3.5 h-3.5" /> What Is Inside DevOps Store?
              </div>
              <h2 className={`text-3xl md:text-4xl font-extrabold tracking-tight ${isLight ? "text-[#0E1F18]" : "text-[#FFFFFF]"}`}>
                Everything in One Unified Feed
              </h2>
              <p className={`mt-2 text-sm md:text-base max-w-2xl ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>
                Not an e-commerce shop. We are a free, community-powered engineering archive curated with real-world infrastructure assets:
              </p>
            </div>

            <button
              onClick={() => handleBrowseLibrary()}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all w-fit cursor-pointer border ${
                isLight
                  ? "bg-[#FFFFFF] hover:bg-[#F3F6F1] text-[#0E1F18] border-[#C9D6CC] hover:border-[#0B6B4A]"
                  : "bg-[#0E1F18] hover:bg-[#163026] text-[#F3F6F1] border-[#C9D6CC]/25"
              }`}
            >
              Open Live Resource Desk <ArrowRight className={`w-4 h-4 ${isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"}`} />
            </button>
          </div>

          <AlternatingOverviewCards
            onBrowseTab={handleBrowseLibrary}
            isLight={isLight}
            cards={[
              {
                num: "01",
                category: "AWS & Cloud Architectures",
                statement: "Interactive AWS & cloud topologies built for real-world multi-AZ packet flows.",
                onClick: () => {
                  document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' });
                },
              },
              {
                num: "02",
                category: "GitHub IaC & Repositories",
                statement: "Production-grade Terraform modules, Kubernetes manifests & CI/CD pipelines ready to clone.",
                onClick: () => handleBrowseLibrary('git'),
              },
              {
                num: "03",
                category: "YouTube Playlists & Guides",
                hasDualButtons: true,
                statement: "Handpicked DevOps video series, system design breakdowns & live debugging walkthroughs.",
                onClick: () => handleBrowseLibrary('ypl'),
              },
              {
                num: "04",
                category: "Company Talent Directory",
                statement: "Verified recruiter emails & direct hiring channels for DevOps and SRE engineers.",
                onClick: () => handleBrowseLibrary('email'),
              },
              {
                num: "05",
                category: "In-Depth Technical Blogs",
                statement: "Real-world outage post-mortems, scaling blueprints & zero-trust observability guides.",
                onClick: () => handleBrowseLibrary('blog'),
              },
              {
                num: "06",
                category: "Linux & System Cheatsheets",
                statement: "Copy-pasteable kubectl commands, Docker diagnostics & high-pressure incident runbooks.",
                onClick: () => handleBrowseLibrary('lab'),
              },
              {
                num: "07",
                category: "Threads Architecture Posts",
                statement: "Multi-slide visual blueprints, Kubernetes topology infographics & daily cloud insights.",
                onClick: () => handleBrowseLibrary('th'),
              },
            ]}
          />
        </div>
      </section>

      {/* ================= WHY DEVOPS STORE? ================= */}
      <section id="learn" className={`py-24 scroll-mt-20 transition-colors ${
        isLight ? "bg-[#F3F6F1]" : "bg-[#0E1F18]"
      }`}>
        <div className="mx-auto max-w-7xl px-6">
          <FadeIn>
            <div className="mb-14 text-center max-w-2xl mx-auto">
              <p className={`mb-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.25em] ${
                isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"
              }`}>
                Why DevOps Store?
              </p>
              <h2 className={`text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight ${
                isLight ? "text-[#0E1F18]" : "text-[#FFFFFF]"
              }`}>
                Built for Real-World{" "}
                <span className={isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"}>
                  DevOps Learning
                </span>
              </h2>
              <p className={`mt-4 text-base sm:text-lg leading-relaxed ${
                isLight ? "text-[#46594F]" : "text-[#C9D6CC]"
              }`}>
                Everything you need to learn faster, organize your resources, and grow alongside a community of cloud engineers.
              </p>
            </div>
          </FadeIn>

          {/* STACKED OVERLAPPING HD FEATURE CARDS */}
          <StackedShowcaseDeck
            slides={WHY_SHOWCASE_IMAGES}
            isLight={isLight}
            onSelect={(tab) => handleBrowseLibrary(tab)}
          />
        </div>
      </section>

      {/* ================= KUBERNETES ANIMATION ================= */}
      <section className={`border-t py-24 transition-colors ${
        isLight ? "border-[#C9D6CC] bg-[#FFFFFF]" : "border-[#C9D6CC]/15 bg-[#0E1F18]"
      }`}>
        <FadeIn>
        <div className="mx-auto max-w-7xl px-6 grid gap-12 lg:grid-cols-2 items-center">
          <div>
            <h2 className={`text-3xl md:text-4xl font-bold mb-4 ${isLight ? "text-[#0E1F18]" : "text-[#FFFFFF]"}`}>
              Scale with <span className={isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"}>Confidence</span>
            </h2>
            <p className={`text-lg leading-relaxed ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>
              Master Kubernetes orchestration. Watch as your pods automatically scale across healthy nodes, ensuring high availability and robust performance for your applications. Learn the essential strategies for resilient infrastructure.
            </p>
          </div>
          <div className="flex justify-center lg:justify-end">
            <div className={`w-full max-w-[420px] rounded-2xl ${isLight ? "shadow-xl ring-1 ring-[#C9D6CC]" : ""}`}>
              <K8sPods />
            </div>
          </div>
        </div>
        </FadeIn>
      </section>

      {/* ================= AWS CLOUD TOPOLOGY & ARCHITECTURE ================= */}
      <section id="architecture" className={`border-t py-24 overflow-hidden scroll-mt-16 transition-colors ${
        isLight ? "border-[#C9D6CC] bg-[#F3F6F1]" : "border-[#C9D6CC]/15 bg-[#12261e]"
      }`}>
        <FadeIn>
        <div className="mx-auto max-w-7xl px-6 flex flex-col gap-12">
          <div className="text-center relative z-10">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-4 border ${
              isLight ? "bg-[#E4ECE5] text-[#0B6B4A] border-[#C9D6CC]" : "bg-[#0E1F18] border-[#0B6B4A] text-[#A3F069]"
            }`}>
              <AwsLogo className="w-5 h-3.5" /> High-Availability Infrastructure
            </div>
            <h2 className={`text-3xl md:text-5xl font-bold mb-4 ${isLight ? "text-[#0E1F18]" : "text-[#FFFFFF]"}`}>
              Production <span className={isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"}>AWS Architecture</span>
            </h2>
            <p className={`text-lg max-w-2xl mx-auto leading-relaxed ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>
              Explore the live architecture with official AWS service iconography. Trace packets from Route 53 and AWS WAF through the Application Load Balancer into private Multi-AZ EC2 compute, ElastiCache, RDS, and S3.
            </p>
          </div>
          <div className="w-full flex justify-center mt-4">
            <PipelineAnimation />
          </div>
        </div>
        </FadeIn>
      </section>

      {/* ================= EXPLORE CATALOGS ================= */}
      <section className={`mx-auto max-w-7xl px-6 py-20 relative z-10 border-t ${
        isLight ? "border-[#C9D6CC]" : "border-[#C9D6CC]/15"
      }`}>
        <FadeIn>
          <div className="text-center mb-12">
            <h2 className={`text-3xl md:text-4xl font-extrabold tracking-tight mb-4 ${isLight ? "text-[#0E1F18]" : "text-[#FFFFFF]"}`}>
              Explore Our{" "}
              <span className={isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"}>
                Deep Catalogs
              </span>
            </h2>
            <p className={`text-lg max-w-2xl mx-auto ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>
              Everything you need to level up your engineering career. From technical tutorials to exclusive company insights, all curated in one central hub.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* First Black Card: CKA Logo -> Solid Black Arrow -> CKS RESOURCES */}
            <button
              type="button"
              onClick={() => handleBrowseLibrary('blog')}
              className="group relative flex h-32 sm:h-36 w-full items-center justify-center gap-3 sm:gap-4 rounded-xl border border-[#7C3AED]/75 bg-[#121212] px-5 text-white transition-all duration-300 hover:-translate-y-1 hover:border-[#A855F7] hover:bg-[#171717] hover:shadow-[0_14px_34px_-10px_rgba(124,58,237,0.45)] cursor-pointer"
            >
              <img
                src="/images/kubernetes-cka-color.png"
                alt="Certified Kubernetes Administrator (CKA) Logo"
                className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 object-contain select-none transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
                decoding="async"
              />

              <span
                aria-hidden="true"
                className="flex shrink-0 items-center justify-center rounded-md bg-white px-2 py-1"
              >
                <svg
                  viewBox="0 0 44 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-3.5 w-7 sm:h-4 sm:w-8 text-black"
                >
                  <rect x="0" y="7.5" width="30" height="5" rx="1" fill="currentColor" />
                  <polygon points="27,2 44,10 27,18" fill="currentColor" />
                </svg>
              </span>

              <span className="text-left text-xl sm:text-2xl font-black uppercase tracking-tight leading-tight text-white">
                CKS RESOURCES
              </span>
            </button>

            {[
              {
                label: "Terraform Modules",
                tab: "git",
                icon: (
                  <svg viewBox="0 0 24 24" className="w-8 h-8 shrink-0" fill="none">
                    <path d="M12 2L3 7v10l9 5 9-7V7l-9-5z" fill="#7B42BC" stroke="#9333EA" strokeWidth="1"/>
                    <path d="M12 12l9-5M12 12l-9-5M12 12v10" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                ),
              },
              {
                label: "Advanced GitHub Repositories",
                tab: "git",
                icon: <Github className="w-8 h-8 shrink-0 text-white" strokeWidth={2} />,
              },
              {
                label: "AI & ML Roadmaps",
                tab: "blog",
                icon: (
                  <svg viewBox="0 0 24 24" className="w-8 h-8 shrink-0 text-[#C084FC]" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeLinecap="round"/>
                    <circle cx="12" cy="12" r="3" fill="currentColor"/>
                  </svg>
                ),
              },
              {
                label: "AI Websites",
                tab: "web",
                icon: (
                  <svg viewBox="0 0 24 24" className="w-8 h-8 shrink-0 text-[#38BDF8]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                ),
              },
              {
                label: "Hands-on Labs",
                tab: "lab",
                icon: <Code2 className="w-8 h-8 shrink-0 text-[#34D399]" strokeWidth={2.2} />,
              },
              {
                label: "Tech Videos",
                tab: "ypl",
                icon: <Youtube className="w-8 h-8 shrink-0 text-[#FF3B30]" strokeWidth={2.2} />,
              },
              {
                label: "Production Guides",
                tab: "blog",
                icon: (
                  <svg viewBox="0 0 24 24" className="w-8 h-8 shrink-0" fill="none">
                    <circle cx="12" cy="12" r="9" stroke="#326CE5" strokeWidth="2.2"/>
                    <path d="M12 5v14M5 12h14M7.5 7.5l9 9M7.5 16.5l9-9" stroke="#326CE5" strokeWidth="1.8" strokeLinecap="round"/>
                  </svg>
                ),
              },
              {
                label: "LinkedIn DevOps Guide",
                tab: "lp",
                icon: (
                  <svg viewBox="0 0 24 24" className="w-8 h-8 shrink-0" fill="none">
                    <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
                    <path d="M7.5 10V17M7.5 7.2V7.3M11.2 17V10M11.2 12.6C11.2 10.9 12.6 10 14.1 10C15.7 10 16.7 11 16.7 12.9V17" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ),
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleBrowseLibrary(item.tab)}
                className="group relative flex h-32 sm:h-36 w-full items-center justify-center gap-3.5 rounded-xl border border-[#7C3AED]/75 bg-[#121212] px-6 text-white transition-all duration-300 hover:-translate-y-1 hover:border-[#A855F7] hover:bg-[#171717] hover:shadow-[0_14px_34px_-10px_rgba(124,58,237,0.45)] cursor-pointer"
              >
                <span className="transition-transform duration-300 group-hover:scale-110">
                  {item.icon}
                </span>
                <span className="text-xl sm:text-2xl font-extrabold tracking-wide text-white">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </FadeIn>
      </section>

      {/* ================= TERMINAL ANIMATION ================= */}
      <section className={`border-t py-24 transition-colors ${
        isLight ? "border-[#C9D6CC] bg-[#E4ECE5]" : "border-[#C9D6CC]/15 bg-[#12261e]"
      }`}>
        <FadeIn>
        <div className="mx-auto max-w-7xl px-6 grid gap-12 lg:grid-cols-2 items-center">
          <div className="order-2 lg:order-1 flex justify-center lg:justify-start">
            <div className={`w-full max-w-[600px] rounded-2xl ${isLight ? "shadow-xl ring-1 ring-[#C9D6CC]" : ""}`}>
              <Terminal />
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <h2 className={`text-3xl md:text-4xl font-bold mb-4 ${isLight ? "text-[#0E1F18]" : "text-[#FFFFFF]"}`}>
              Master the <span className={isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"}>Terminal</span>
            </h2>
            <p className={`text-base sm:text-lg leading-relaxed mb-5 ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>
              Read curated blogs and hands-on tutorials covering the real-world commands used across production-ready DevOps and Kubernetes workflows:
            </p>

            <ul className={`space-y-2.5 text-sm sm:text-[15px] leading-relaxed mb-6 ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>
              <li className="flex items-start gap-2.5">
                <span className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${isLight ? "bg-[#0B6B4A]" : "bg-[#A3F069]"}`} />
                <span>
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0E1F18] border-[#C9D6CC]" : "bg-[#0E1F18] text-[#A3F069] border-[#0B6B4A]"}`}>kubectl run</code>{" "}
                  with{" "}
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0B6B4A] border-[#C9D6CC]" : "bg-[#0E1F18] text-sky-300 border-[#0B6B4A]"}`}>--dry-run=client -o yaml</code>, to generate YAML instead of typing it
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${isLight ? "bg-[#0B6B4A]" : "bg-[#A3F069]"}`} />
                <span>
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0E1F18] border-[#C9D6CC]" : "bg-[#0E1F18] text-[#A3F069] border-[#0B6B4A]"}`}>create deploy</code>{" "}
                  and{" "}
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0E1F18] border-[#C9D6CC]" : "bg-[#0E1F18] text-[#A3F069] border-[#0B6B4A]"}`}>expose</code>, to build workloads and Services in one line each
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${isLight ? "bg-[#0B6B4A]" : "bg-[#A3F069]"}`} />
                <span>
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0E1F18] border-[#C9D6CC]" : "bg-[#0E1F18] text-[#A3F069] border-[#0B6B4A]"}`}>set image</code>{" "}
                  and{" "}
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0E1F18] border-[#C9D6CC]" : "bg-[#0E1F18] text-[#A3F069] border-[#0B6B4A]"}`}>rollout undo</code>, for updates and instant rollbacks
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${isLight ? "bg-[#0B6B4A]" : "bg-[#A3F069]"}`} />
                <span>
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0E1F18] border-[#C9D6CC]" : "bg-[#0E1F18] text-[#A3F069] border-[#0B6B4A]"}`}>explain</code>{" "}
                  with{" "}
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0B6B4A] border-[#C9D6CC]" : "bg-[#0E1F18] text-sky-300 border-[#0B6B4A]"}`}>--recursive</code>, which puts the docs inside your terminal
                </span>
              </li>
            </ul>

            <h3 className={`text-sm sm:text-base font-bold uppercase tracking-wider mb-3 ${isLight ? "text-[#0E1F18]" : "text-[#A3F069]"}`}>
              The ones people forget:
            </h3>
            <ul className={`space-y-2.5 text-sm sm:text-[15px] leading-relaxed ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>
              <li className="flex items-start gap-2.5">
                <span className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${isLight ? "bg-[#0B6B4A]" : "bg-[#A3F069]"}`} />
                <span>
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0E1F18] border-[#C9D6CC]" : "bg-[#0E1F18] text-[#A3F069] border-[#0B6B4A]"}`}>logs -p</code>, to read logs from the crashed container instead of the new one
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${isLight ? "bg-[#0B6B4A]" : "bg-[#A3F069]"}`} />
                <span>
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0E1F18] border-[#C9D6CC]" : "bg-[#0E1F18] text-[#A3F069] border-[#0B6B4A]"}`}>top pod --sort-by=memory</code>, to find the memory hog fast
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${isLight ? "bg-[#0B6B4A]" : "bg-[#A3F069]"}`} />
                <span>
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0E1F18] border-[#C9D6CC]" : "bg-[#0E1F18] text-[#A3F069] border-[#0B6B4A]"}`}>auth can-i</code>{" "}
                  with{" "}
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0B6B4A] border-[#C9D6CC]" : "bg-[#0E1F18] text-sky-300 border-[#0B6B4A]"}`}>--as</code>, to test RBAC before the grader does
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${isLight ? "bg-[#0B6B4A]" : "bg-[#A3F069]"}`} />
                <span>
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0E1F18] border-[#C9D6CC]" : "bg-[#0E1F18] text-[#A3F069] border-[#0B6B4A]"}`}>drain</code>{" "}
                  with{" "}
                  <code className={`font-mono text-xs sm:text-[13px] font-semibold px-1.5 py-0.5 rounded border ${isLight ? "bg-[#FFFFFF] text-[#0B6B4A] border-[#C9D6CC]" : "bg-[#0E1F18] text-sky-300 border-[#0B6B4A]"}`}>--ignore-daemonsets</code>, for safe node maintenance
                </span>
              </li>
            </ul>
          </div>
        </div>
        </FadeIn>
      </section>

      {/* ================= DOMAINS ================= */}
      <section id="domains" className={`mx-auto max-w-7xl px-6 py-20 transition-colors`}>
        <FadeIn>
        <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className={`mb-2 text-sm uppercase tracking-[0.25em] font-semibold ${
              isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"
            }`}>
              Explore
            </p>

            <h2 className={`text-4xl font-bold ${isLight ? "text-[#0E1F18]" : "text-[#FFFFFF]"}`}>
              DevOps <span className={isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"}>Domains</span>
            </h2>
          </div>

          <button
            onClick={() => handleBrowseLibrary()}
            className={`flex items-center gap-2 font-semibold transition-colors cursor-pointer ${
              isLight ? "text-[#0B6B4A] hover:text-[#0E1F18]" : "text-[#A3F069] hover:text-white"
            }`}
          >
            View all resources <ArrowRight size={18} />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {domains.map((domain) => (
            <button
              key={domain.name}
              onClick={() => handleBrowseLibrary('lab')}
              className={`group flex items-center justify-between rounded-xl border p-5 text-left transition hover:-translate-y-1 cursor-pointer ${
                isLight
                  ? "border-[#C9D6CC] bg-[#FFFFFF] shadow-xs hover:border-[#0B6B4A] hover:bg-[#E4ECE5]/40 text-[#0E1F18]"
                  : "border-[#C9D6CC]/20 bg-[#142a21] hover:border-[#A3F069] text-[#F3F6F1]"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{domain.icon}</span>
                <span className={`font-semibold ${isLight ? "text-[#0E1F18]" : "text-[#FFFFFF]"}`}>{domain.name}</span>
              </div>

              <ArrowRight
                size={17}
                className={`transition group-hover:translate-x-1 ${
                  isLight ? "text-[#46594F] group-hover:text-[#0B6B4A]" : "text-[#C9D6CC] group-hover:text-[#A3F069]"
                }`}
              />
            </button>
          ))}
        </div>
        </FadeIn>
      </section>

      {/* ================= PIPELINE ANIMATION ================= */}
      <section className={`border-t py-24 transition-colors ${
        isLight ? "border-[#C9D6CC] bg-[#FFFFFF]" : "border-[#C9D6CC]/15 bg-[#0E1F18]"
      }`}>
        <FadeIn>
        <div className="mx-auto max-w-7xl px-6 grid gap-12 lg:grid-cols-2 items-center">
          <div>
            <h2 className={`text-3xl md:text-4xl font-bold mb-4 ${isLight ? "text-[#0E1F18]" : "text-[#FFFFFF]"}`}>
              Automate your <span className={isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"}>Pipelines</span>
            </h2>
            <p className={`text-lg leading-relaxed ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>
              Streamline your development lifecycle. Build, test, and deploy faster with robust CI/CD pipelines that catch errors early and ship code securely to production.
            </p>
          </div>
          <div className="flex justify-center lg:justify-end">
            <div className={`w-full max-w-[420px] rounded-2xl ${isLight ? "shadow-xl ring-1 ring-[#C9D6CC]" : ""}`}>
              <Pipeline />
            </div>
          </div>
        </div>
        </FadeIn>
      </section>

      {/* ================= SHARE (DEEP FOREST DARK SECTION) ================= */}
      <section id="resources" className="mx-auto max-w-7xl px-6 py-20">
        <FadeIn>
        <div className="relative overflow-hidden rounded-3xl border border-[#0B6B4A]/40 bg-[#0E1F18] p-8 md:p-14 text-[#FFFFFF] shadow-xl">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#0B6B4A]/35 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 left-1/3 h-60 w-60 rounded-full bg-[#A3F069]/15 blur-3xl pointer-events-none" />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              {/* Electric Logo Animation Section */}
              <div className="relative mb-8 inline-flex items-center justify-center p-6">
                {/* SVG Filter Definition */}
                <svg width="0" height="0" className="absolute w-0 h-0">
                  <filter id="electric-wave" x="-50%" y="-50%" width="200%" height="200%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" result="noise">
                      <animate attributeName="baseFrequency" values="0.04;0.05;0.04" dur="2s" repeatCount="indefinite" />
                    </feTurbulence>
                    <feDisplacementMap in="SourceGraphic" in2="noise" scale="8" xChannelSelector="R" yChannelSelector="G" result="displaced" />
                    
                    <feGaussianBlur in="displaced" stdDeviation="3" result="blur1" />
                    <feGaussianBlur in="displaced" stdDeviation="1" result="blur2" />
                    
                    <feComponentTransfer in="blur1" result="glow">
                      <feFuncA type="linear" slope="2" />
                    </feComponentTransfer>

                    <feMerge>
                      <feMergeNode in="glow" />
                      <feMergeNode in="blur2" />
                      <feMergeNode in="displaced" />
                    </feMerge>
                  </filter>
                </svg>

                {/* Animated Electric Border */}
                <div 
                  className="absolute inset-0 rounded-full border-[3px] border-[#A3F069]"
                  style={{ filter: "url(#electric-wave)", animation: "electric-pulse 2.5s ease-in-out infinite" }}
                />
                
                {/* Secondary inner rotating border */}
                <div 
                  className="absolute inset-2 rounded-full border border-[#A3F069]/50 border-dashed"
                  style={{ animation: "spin-slow 6s linear infinite" }}
                />

                {/* Centered Icon */}
                <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-[#163026] shadow-[0_0_20px_rgba(163,240,105,0.25)]">
                  <Code2 className="w-8 h-8 text-[#A3F069]" />
                </div>
              </div>

              <h2 className="text-4xl font-bold leading-tight text-[#FFFFFF]">
                Have Something Useful
                <br />
                to <span className="text-[#A3F069]">Share?</span>
              </h2>

              <p className="mt-5 max-w-lg leading-7 text-[#C9D6CC]">
                Found a helpful DevOps link, tutorial, article, tool, or have a
                question? Forward it and help make DevOps Store more useful for
                everyone.
              </p>
            </div>

            <div className="rounded-2xl border border-[#C9D6CC]/20 bg-[#163026] p-7">
              <a
                href="https://forms.gle/9K951bFHCiGWfTMQA"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#A3F069] text-[#0E1F18] px-5 py-4 font-bold shadow-md transition hover:bg-[#93e358]"
              >
                Click here
                <ArrowRight size={18} />
              </a>

              <p className="mt-5 text-sm text-[#C9D6CC]">
                Your contribution helps other DevOps learners discover valuable
                knowledge. ❤️
              </p>
            </div>
          </div>
        </div>
        </FadeIn>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className={`mx-auto max-w-7xl px-6 py-24 text-center transition-colors ${
        isLight ? "bg-[#F3F6F1] rounded-3xl border border-[#C9D6CC] my-8 shadow-xs" : ""
      }`}>
        <FadeIn>
          <h2 className={`text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.06] mb-6 ${isLight ? "text-[#0E1F18]" : "text-[#FFFFFF]"}`}>
            Close 50 tabs.
            <br />
            <span className={isLight ? "text-[#0B6B4A]" : "text-[#A3F069]"}>
              Open one.
            </span>
          </h2>
          <p className={`text-base sm:text-lg max-w-xl mx-auto mb-8 ${isLight ? "text-[#46594F]" : "text-[#C9D6CC]"}`}>
            Ready to explore the DevOps Store?
          </p>
          <div className="flex justify-center">
            <button
              onClick={() => handleBrowseLibrary()}
              className="group flex items-center gap-2 rounded-xl px-7 py-4 font-bold text-[#0E1F18] bg-[#A3F069] hover:bg-[#93e358] border border-[#0B6B4A]/20 transition-all hover:-translate-y-0.5 cursor-pointer shadow-md"
            >
              Browse Resources <ArrowRight size={18} className="transition-transform group-hover:translate-x-1 text-[#0E1F18]" />
            </button>
          </div>
        </FadeIn>
      </section>

      {/* ================= FOOTER (DEEP FOREST GREEN) ================= */}
      <footer id="about" className="border-t border-[#C9D6CC]/20 bg-[#0E1F18] text-[#C9D6CC] transition-colors">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3">
              <h3 className="text-xl font-bold tracking-tight text-[#FFFFFF]">
                DevOps <span className="text-[#A3F069]">Store</span>
              </h3>
            </div>

            <p className="mt-5 leading-7 text-[#C9D6CC]">
              Connect with me on these platforms
            </p>

            <div className="mt-6 flex gap-3">
              <a href="https://www.linkedin.com/in/mahidhara-kailash-850611144/" target="_blank" rel="noreferrer" title="LinkedIn Profile" aria-label="LinkedIn Profile" className="flex items-center justify-center rounded-full border border-[#C9D6CC]/25 w-10 h-10 hover:bg-[#163026] overflow-hidden transition-colors">
                <img src="/linkedin-app-icon.webp" alt="LinkedIn" className="w-6 h-6 object-cover" />
              </a>
              <a href="https://www.instagram.com/devops_learnings/" target="_blank" rel="noreferrer" title="Instagram Profile" aria-label="Instagram Profile" className="flex items-center justify-center rounded-full border border-[#C9D6CC]/25 w-10 h-10 hover:bg-[#163026] overflow-hidden transition-colors">
                <Instagram className="w-5 h-5 text-[#A3F069]" />
              </a>
              <a href="mailto:suryakailash.mahidhara@gmail.com" title="Email Suryakailash" aria-label="Email Suryakailash" className="flex items-center justify-center rounded-full border border-[#C9D6CC]/25 w-10 h-10 hover:bg-[#163026] transition-colors text-[#C9D6CC] hover:text-[#A3F069]">
                <Mail size={18} />
              </a>
            </div>
          </div>

          <FooterColumn
            title="Explore"
            links={[
              { label: "All Resources", onClick: () => handleBrowseLibrary() },
              { label: "Guides", onClick: () => handleBrowseLibrary('yt') },
              { label: "Tutorials", onClick: () => handleBrowseLibrary('ypl') },
              { label: "Tools", onClick: () => handleBrowseLibrary('web') },
              { label: "Cheat Sheets", onClick: () => handleBrowseLibrary('lab') },
            ]}
          />

          <FooterColumn
            title="Learn & Grow"
            links={[
              { label: "Learning Paths", onClick: () => handleBrowseLibrary('blog') },
              { label: "Best Practices", onClick: () => handleBrowseLibrary('blog') },
              { label: "Hands-on Labs", onClick: () => handleBrowseLibrary('lab') },
              { label: "DevOps Roadmap", onClick: () => handleBrowseLibrary('git') },
            ]}
          />

          <FooterColumn
            title="DevOps Domains"
            links={[
              { label: "Kubernetes", onClick: () => { document.getElementById('domains')?.scrollIntoView({ behavior: 'smooth' }); } },
              { label: "Cloud", onClick: () => { document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' }); } },
              { label: "CI/CD", onClick: () => { document.getElementById('domains')?.scrollIntoView({ behavior: 'smooth' }); } },
              { label: "Infrastructure", onClick: () => { document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' }); } },
              { label: "Observability", onClick: () => { document.getElementById('domains')?.scrollIntoView({ behavior: 'smooth' }); } },
            ]}
          />

          <div>
            <h4 className="font-bold text-[#FFFFFF]">Stay Updated</h4>

            <p className="mt-4 text-sm leading-6 text-[#C9D6CC]">
              Get useful DevOps resources and updates in your inbox.
            </p>

            <form onSubmit={handleNewsletterSubmit} className="mt-5 flex flex-col gap-2">
              <div className="flex rounded-xl border border-[#C9D6CC]/25 bg-[#163026] p-1 focus-within:border-[#A3F069] transition-colors">
                <input
                  type="email"
                  aria-label="Enter your email"
                  placeholder="Enter your email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="w-full bg-transparent px-4 py-3 text-sm outline-none placeholder:text-[#C9D6CC]/70 text-[#FFFFFF]"
                />

                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="rounded-lg bg-[#A3F069] hover:bg-[#93e358] px-4 transition cursor-pointer text-[#0E1F18] font-bold"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
              {newsletterFeedback && (
                <div className={`text-xs px-2 font-medium ${newsletterFeedback.err ? "text-red-300" : "text-[#A3F069]"}`}>
                  {newsletterFeedback.msg}
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="border-t border-[#C9D6CC]/15 py-6 text-center text-sm text-[#C9D6CC]">
          © 2026 DevOps Store. Built with{" "}
          <span className="text-[#A3F069]">♥</span> for DevOps Learners.
        </div>
      </footer>
    </main>
  );
}

function FooterColumn({ title, links }: { title: string; links: Array<{ label: string; onClick?: () => void }> }) {
  return (
    <div>
      <h4 className="font-bold text-[#FFFFFF]">{title}</h4>

      <div className="mt-5 flex flex-col gap-3">
        {links.map((link) => (
          <button
            key={link.label}
            onClick={link.onClick}
            className="text-left text-sm text-[#C9D6CC] transition hover:text-[#A3F069] cursor-pointer"
          >
            {link.label}
          </button>
        ))}
      </div>
    </div>
  );
}
