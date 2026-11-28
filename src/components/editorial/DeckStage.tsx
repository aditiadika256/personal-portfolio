import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";
import Lenis from "@studio-freight/lenis";
import { RotateCcw } from "lucide-react";
import { DeckCard, type DeckCardConfig } from "./DeckCard";
import { CoverSection } from "./CoverSection";
import { ProjectSpread } from "./ProjectSpread";
import { ExperiencePage } from "./ExperiencePage";
import { CredentialsSection } from "./CredentialsSection";
import { SkillsMatrix } from "./SkillsMatrix";
import { FooterSection } from "./FooterSection";
import { HologramFallback, type HologramSpreadType } from "../3d/HologramFallback";
import { SPREAD_DEFINITIONS } from "./spreadDefinitions";
import type { PortfolioData } from "../../types/portfolio";

export interface ScrollRequest {
  sectionId: HologramSpreadType;
  seq: number;
}

interface DeckStageProps {
  data: PortfolioData;
  activeSection: HologramSpreadType;
  onSectionChange: (sectionId: HologramSpreadType) => void;
  scrollRequest: ScrollRequest | null;
}

export const DeckStage: React.FC<DeckStageProps> = ({
  data,
  activeSection,
  onSectionChange,
  scrollRequest,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const snapTimeoutRef = useRef<number | null>(null);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isHovering3D, setIsHovering3D] = useState<boolean>(false);
  const [activeProjectIdx, setActiveProjectIdx] = useState<number>(0);

  const [isIntroPlaying, setIsIntroPlaying] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const desktop = window.innerWidth >= 1024;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return desktop && !reduced && window.scrollY < 40;
  });
  const [introRunId, setIntroRunId] = useState<number>(0);
  const isIntroPlayingRef = useRef<boolean>(isIntroPlaying);

  useEffect(() => {
    isIntroPlayingRef.current = isIntroPlaying;
  }, [isIntroPlaying]);

  const introOffset = useMotionValue<number>(isIntroPlaying ? 5 : 0);
  const introTilt = useMotionValue<number>(isIntroPlaying ? 1 : 0);
  const introShift = useMotionValue<number>(isIntroPlaying ? 1 : 0);

  const deckCenterOffsetX = useTransform(introShift, [0, 1], ["0vw", "18vw"]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Mobile scroll-spy via IntersectionObserver so sticky nav always reflects active section
  useEffect(() => {
    if (isDesktop) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id as HologramSpreadType;
            onSectionChange(id);
            break;
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
    );

    for (const def of SPREAD_DEFINITIONS) {
      const el = document.getElementById(def.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [isDesktop, onSectionChange]);

  useEffect(() => {
    if (!isDesktop || prefersReducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isDesktop, prefersReducedMotion]);

  useEffect(() => {
    if (!isIntroPlaying || !isDesktop || prefersReducedMotion) return;

    let aborted = false;
    const activeControls: AnimationPlaybackControls[] = [];

    const stopAll = () => {
      activeControls.forEach((c) => c.stop());
      activeControls.length = 0;
    };

    const interruptIntro = () => {
      if (aborted || !isIntroPlayingRef.current) return;
      aborted = true;
      stopAll();
      Promise.all([
        animate(introOffset, 0, { duration: 0.28, ease: [0.16, 1, 0.3, 1] }),
        animate(introTilt, 0, { duration: 0.28, ease: [0.16, 1, 0.3, 1] }),
        animate(introShift, 0, { duration: 0.28, ease: [0.16, 1, 0.3, 1] }),
      ]).then(() => {
        setIsIntroPlaying(false);
      });
    };

    const runSequence = async () => {
      introOffset.set(5);
      introTilt.set(1);
      introShift.set(1);

      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 320);
        activeControls.push({
          stop: () => window.clearTimeout(timer),
        } as AnimationPlaybackControls);
      });
      if (aborted) return;

      const tiltAnim = animate(introTilt, 0, {
        duration: 1.05,
        ease: [0.22, 1, 0.36, 1],
      });
      const sweepAnim = animate(introOffset, 0, {
        duration: 1.15,
        ease: [0.16, 1, 0.3, 1],
      });
      activeControls.push(tiltAnim, sweepAnim);

      await Promise.all([tiltAnim, sweepAnim]);
      if (aborted) return;

      const shiftAnim = animate(introShift, 0, {
        duration: 0.42,
        ease: [0.16, 1, 0.3, 1],
      });
      activeControls.push(shiftAnim);
      await shiftAnim;
      if (aborted) return;

      setIsIntroPlaying(false);
    };

    window.addEventListener("wheel", interruptIntro, { passive: true, once: true });
    window.addEventListener("touchstart", interruptIntro, { passive: true, once: true });
    window.addEventListener("keydown", interruptIntro, { once: true });

    runSequence();

    return () => {
      aborted = true;
      stopAll();
      window.removeEventListener("wheel", interruptIntro);
      window.removeEventListener("touchstart", interruptIntro);
      window.removeEventListener("keydown", interruptIntro);
    };
  }, [introRunId, isIntroPlaying, isDesktop, prefersReducedMotion, introOffset, introTilt, introShift]);

  const scrollToSpreadIndex = useCallback(
    (index: number, duration = 0.78) => {
      const clamped = Math.max(0, Math.min(SPREAD_DEFINITIONS.length - 1, index));
      const targetDef = SPREAD_DEFINITIONS[clamped];

      if (snapTimeoutRef.current !== null) {
        window.clearTimeout(snapTimeoutRef.current);
        snapTimeoutRef.current = null;
      }

      if (isIntroPlayingRef.current) {
        introOffset.stop();
        introTilt.stop();
        introShift.stop();
        introOffset.set(0);
        introTilt.set(0);
        introShift.set(0);
        setIsIntroPlaying(false);
      }

      if (!isDesktop) {
        const el = document.getElementById(targetDef.id);
        el?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
        setActiveIndex(clamped);
        onSectionChange(targetDef.id);
        return;
      }

      isProgrammaticScrollRef.current = true;
      window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, Math.round(duration * 1000) + 120);

      const targetY = clamped * window.innerHeight;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { duration });
      } else {
        window.scrollTo({
          top: targetY,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    },
    [introOffset, introShift, introTilt, isDesktop, onSectionChange, prefersReducedMotion]
  );

  const handleReplayIntro = useCallback(() => {
    if (!isDesktop || prefersReducedMotion) return;

    const startReplay = () => {
      setActiveIndex(0);
      onSectionChange("cover");
      introOffset.set(5);
      introTilt.set(1);
      introShift.set(1);
      setIsIntroPlaying(true);
      setIntroRunId((n) => n + 1);
    };

    if (window.scrollY > 10) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 0.55, onComplete: startReplay });
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
        startReplay();
      }
    } else {
      startReplay();
    }
  }, [introOffset, introShift, introTilt, isDesktop, onSectionChange, prefersReducedMotion]);

  useEffect(() => {
    if (!scrollRequest) return;
    const idx = SPREAD_DEFINITIONS.findIndex((s) => s.id === scrollRequest.sectionId);
    if (idx === -1) return;

    if (!isDesktop) {
      document
        .getElementById(SPREAD_DEFINITIONS[idx].id)
        ?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      return;
    }

    isProgrammaticScrollRef.current = true;
    window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 900);

    const targetY = idx * window.innerHeight;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 0.78 });
    } else {
      window.scrollTo({
        top: targetY,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  }, [scrollRequest, isDesktop, prefersReducedMotion]);

  useEffect(() => {
    if (!isDesktop) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        scrollToSpreadIndex(activeIndex + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        scrollToSpreadIndex(activeIndex - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, isDesktop, scrollToSpreadIndex]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const rawScrollVIndex = useTransform(scrollYProgress, [0, 1], [0, SPREAD_DEFINITIONS.length - 1]);
  const smoothScrollVIndex = useSpring(rawScrollVIndex, {
    stiffness: 190,
    damping: 28,
    mass: 0.85,
  });

  const vIndex = useTransform(() => {
    const base = prefersReducedMotion ? rawScrollVIndex.get() : smoothScrollVIndex.get();
    return Math.max(0, Math.min(SPREAD_DEFINITIONS.length - 1, base + introOffset.get()));
  });

  // Gentle idle scroll-snap settle so cards never stall halfway between sections
  useMotionValueEvent(rawScrollVIndex, "change", (raw) => {
    if (!isDesktop || prefersReducedMotion || isIntroPlayingRef.current || isProgrammaticScrollRef.current) {
      return;
    }
    if (snapTimeoutRef.current !== null) {
      window.clearTimeout(snapTimeoutRef.current);
    }
    snapTimeoutRef.current = window.setTimeout(() => {
      const nearest = Math.max(0, Math.min(SPREAD_DEFINITIONS.length - 1, Math.round(raw)));
      if (Math.abs(raw - nearest) > 0.035) {
        scrollToSpreadIndex(nearest, 0.45);
      }
    }, 200);
  });

  useEffect(() => {
    return () => {
      if (snapTimeoutRef.current !== null) {
        window.clearTimeout(snapTimeoutRef.current);
      }
    };
  }, []);

  useMotionValueEvent(vIndex, "change", (latest) => {
    if (!isDesktop || isIntroPlayingRef.current) return;
    const clamped = Math.max(0, Math.min(SPREAD_DEFINITIONS.length - 1, Math.round(latest)));
    if (clamped !== activeIndex) {
      setActiveIndex(clamped);
      const nextId = SPREAD_DEFINITIONS[clamped].id;
      if (activeSection !== nextId) {
        onSectionChange(nextId);
      }
    }
  });

  const preferredName = data.profile.preferredName || data.profile.fullName || "Portfolio";
  const currentProject = data.projects[activeProjectIdx] || data.projects[0];
  const isKpknlActive =
    activeIndex === 1 && currentProject?.id?.toLowerCase().includes("kpknl");

  const cardConfigs: DeckCardConfig[] = useMemo(
    () => [
      {
        id: "cover",
        label: "Overview",
        eyebrow: "01 // Overview",
        previewTitle: preferredName,
        previewSubtitle: data.profile.editorialRole,
        accentHex: SPREAD_DEFINITIONS[0].accentHex,
        secondaryHex: SPREAD_DEFINITIONS[0].secondaryHex,
        palette: SPREAD_DEFINITIONS[0].card,
      },
      {
        id: "projects",
        label: "Projects",
        eyebrow: "02 // Projects",
        previewTitle: currentProject?.title || "Featured Works",
        previewSubtitle: `${data.projects.length} curated case studies`,
        accentHex: SPREAD_DEFINITIONS[1].accentHex,
        secondaryHex: SPREAD_DEFINITIONS[1].secondaryHex,
        palette: SPREAD_DEFINITIONS[1].card,
      },
      {
        id: "experience",
        label: "Experience",
        eyebrow: "03 // Experience",
        previewTitle: data.experiences[0]?.role || "Research & Work",
        previewSubtitle: data.experiences[0]?.institution || "Timeline",
        accentHex: SPREAD_DEFINITIONS[2].accentHex,
        secondaryHex: SPREAD_DEFINITIONS[2].secondaryHex,
        palette: SPREAD_DEFINITIONS[2].card,
      },
      {
        id: "credentials",
        label: "Credentials",
        eyebrow: "04 // Credentials",
        previewTitle: `${data.certifications.length} Certifications`,
        previewSubtitle: `${data.educations.length} Academic Degrees`,
        accentHex: SPREAD_DEFINITIONS[3].accentHex,
        secondaryHex: SPREAD_DEFINITIONS[3].secondaryHex,
        palette: SPREAD_DEFINITIONS[3].card,
      },
      {
        id: "skills",
        label: "Skills",
        eyebrow: "05 // Skills",
        previewTitle: "Technical Stack",
        previewSubtitle: `${data.skills.hardSkills.length} specialized domains`,
        accentHex: SPREAD_DEFINITIONS[4].accentHex,
        secondaryHex: SPREAD_DEFINITIONS[4].secondaryHex,
        palette: SPREAD_DEFINITIONS[4].card,
      },
      {
        id: "contact",
        label: "Contact",
        eyebrow: "06 // Contact",
        previewTitle: "Get in Touch",
        previewSubtitle: data.profile.location,
        accentHex: SPREAD_DEFINITIONS[5].accentHex,
        secondaryHex: SPREAD_DEFINITIONS[5].secondaryHex,
        palette: SPREAD_DEFINITIONS[5].card,
      },
    ],
    [currentProject, data, preferredName]
  );

  // Mobile / Tablet (< lg): crisp flat Pop-Art editorial stack with live scroll-spy bar
  if (!isDesktop) {
    return (
      <main className="w-full">
        <nav
          aria-label="Jump to section"
          className="sticky top-0 z-30 bg-[#FAF9F7]/95 backdrop-blur-md border-b border-slate-200 px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          {SPREAD_DEFINITIONS.map((def, idx) => (
            <button
              key={def.id}
              type="button"
              onClick={() => scrollToSpreadIndex(idx)}
              style={
                activeSection === def.id
                  ? { backgroundColor: def.card.bg, color: def.card.text, borderColor: def.card.border }
                  : undefined
              }
              className={`px-3 py-1 rounded-full text-[11px] font-mono whitespace-nowrap transition-colors border ${
                activeSection === def.id
                  ? "font-bold"
                  : "bg-white text-slate-700 border-slate-300"
              }`}
            >
              0{idx + 1} {def.label}
            </button>
          ))}
        </nav>

        <section id="cover" className="bg-[#FAF9F7] px-5 py-12 border-b border-slate-200 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full"
            style={{ backgroundColor: SPREAD_DEFINITIONS[0].stageAccentA }}
          />
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-w-2xl mx-auto space-y-8"
          >
            <div
              className="mx-auto w-fit px-8 pt-6 rounded-3xl border-2 border-slate-900"
              style={{
                backgroundColor: SPREAD_DEFINITIONS[0].card.bg,
                boxShadow: SPREAD_DEFINITIONS[0].card.shadow,
              }}
            >
              <img
                src="./me.png"
                alt={`${preferredName} portrait`}
                decoding="async"
                className="h-52 w-auto object-contain"
              />
            </div>
            <CoverSection
              profile={data.profile}
              tags={data.skills.hardSkills.flatMap((c) => c.items).slice(0, 4)}
              onExplore={() => scrollToSpreadIndex(1)}
              skipAnimation
            />
          </motion.div>
        </section>

        <section id="projects" className="bg-[#0A1622] px-5 py-12">
          <div className="max-w-2xl mx-auto space-y-6">
            <div
              className="rounded-2xl border-2 border-white"
              style={{
                backgroundColor: isKpknlActive ? "#38BDF8" : SPREAD_DEFINITIONS[1].card.bg,
                boxShadow: SPREAD_DEFINITIONS[1].card.shadow,
              }}
            >
              <HologramFallback
                spread="projects"
                projectId={currentProject?.id}
                label={currentProject?.category}
              />
            </div>
            <ProjectSpread
              projects={data.projects}
              activeProjectIdx={activeProjectIdx}
              onProjectChange={setActiveProjectIdx}
              skipAnimation
            />
          </div>
        </section>

        <section id="experience" className="bg-[#FBF8F3] px-5 py-12">
          <div className="max-w-2xl mx-auto">
            <ExperiencePage experiences={data.experiences} skipAnimation />
          </div>
        </section>

        <section id="credentials" className="bg-[#111318] px-5 py-12">
          <div className="max-w-2xl mx-auto">
            <CredentialsSection
              educations={data.educations}
              certifications={data.certifications}
              skipAnimation
            />
          </div>
        </section>

        <section id="skills" className="bg-[#F5FBF9] px-5 py-12">
          <div className="max-w-2xl mx-auto">
            <SkillsMatrix skills={data.skills} skipAnimation />
          </div>
        </section>

        <section id="contact" className="bg-[#10172A] px-5 py-14">
          <div className="max-w-2xl mx-auto">
            <FooterSection profile={data.profile} skipAnimation />
          </div>
        </section>
      </main>
    );
  }

  // Desktop (lg+): Spring-Damped Pop-Art Spatial DeckStage with Instant Section Wayfinding
  const activeDef = SPREAD_DEFINITIONS[activeIndex] || SPREAD_DEFINITIONS[0];
  const isDark = isIntroPlaying || activeDef.theme === "dark";
  const stageBgClass = isIntroPlaying ? "bg-[#090F1D]" : activeDef.bgClass;

  const liveAccent = isIntroPlaying
    ? "#FACC15"
    : isKpknlActive
    ? "#38BDF8"
    : activeDef.accentHex;
  const stageAccentA = isIntroPlaying ? "#172554" : activeDef.stageAccentA;
  const stageAccentB = isIntroPlaying ? "#312E81" : activeDef.stageAccentB;

  return (
    <main ref={containerRef} className="relative w-full h-[600vh]">
      {SPREAD_DEFINITIONS.map((s, idx) => (
        <div
          key={s.id}
          id={s.id}
          aria-hidden="true"
          className="absolute w-full pointer-events-none"
          style={{ top: `${idx * 100}vh`, height: "100vh" }}
        />
      ))}

      <div
        className={`sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between transition-colors duration-700 ease-out ${stageBgClass}`}
        style={{ "--spread-accent": liveAccent } as React.CSSProperties}
      >
        {/* Flat Pop-Art Architectural Stage Shapes */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div
            className="animate-aura absolute -left-24 top-[18%] w-[360px] h-[360px] rounded-full transition-colors duration-700"
            style={{ backgroundColor: stageAccentA }}
          />
          <div
            className="animate-aura absolute left-[28%] bottom-[8%] w-[210px] h-[210px] rounded-[40px] transition-colors duration-700"
            style={{ backgroundColor: stageAccentB, animationDelay: "-5s" }}
          />
        </div>

        {/* Left dynamic solid accent bar */}
        <div
          aria-hidden="true"
          className="absolute left-0 top-12 bottom-12 w-1.5 rounded-r-full z-40 transition-colors duration-500"
          style={{ backgroundColor: liveAccent }}
        />

        {/* Top Editorial Masthead with Unmistakable 6-Section Stepper */}
        <header
          className={`relative z-30 pt-4 px-8 xl:px-14 flex items-center justify-between gap-4 border-b pb-3.5 transition-colors duration-500 ${
            isDark ? "border-white/10" : "border-slate-900/10"
          }`}
        >
          {/* Left Identity */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className="w-2.5 h-2.5 rounded-full transition-colors duration-300"
              style={{ backgroundColor: liveAccent }}
            />
            <span
              className={`font-editorial text-sm font-bold tracking-tight ${
                isDark ? "text-white" : "text-slate-950"
              }`}
            >
              {preferredName}
            </span>
          </div>

          {/* Center: Always-Visible 6-Section Wayfinding Bar */}
          {!isIntroPlaying ? (
            <nav
              aria-label="Portfolio sections"
              className={`flex items-center gap-1 p-1 rounded-full border ${
                isDark
                  ? "bg-white/5 border-white/15"
                  : "bg-white/90 border-slate-300 shadow-sm"
              }`}
            >
              {SPREAD_DEFINITIONS.map((def, idx) => {
                const isCurrent = activeIndex === idx;
                return (
                  <button
                    key={def.id}
                    type="button"
                    onClick={() => scrollToSpreadIndex(idx)}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`relative px-3 py-1 rounded-full text-[11px] font-mono transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isCurrent
                        ? "font-bold"
                        : isDark
                        ? "text-slate-300 hover:text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                    style={isCurrent ? { color: def.card.text } : undefined}
                  >
                    {isCurrent && (
                      <motion.span
                        layoutId="masthead-section-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full -z-0"
                        style={{ backgroundColor: def.card.bg }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">
                      0{idx + 1} {def.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          ) : (
            <div className="font-mono text-xs uppercase tracking-widest text-[#FACC15] font-bold">
              Opening Reel · 06 → 01
            </div>
          )}

          {/* Right: Status / Skip */}
          <div className="flex items-center gap-3 text-xs font-mono shrink-0">
            {isIntroPlaying ? (
              <button
                type="button"
                onClick={() => scrollToSpreadIndex(0)}
                className="px-3 py-1 rounded-full bg-white text-slate-950 font-semibold border-2 border-slate-950 transition-colors hover:bg-[#FACC15]"
              >
                Skip Intro →
              </button>
            ) : (
              <span
                className={`hidden xl:inline-flex items-center gap-2 font-medium ${
                  isDark ? "text-slate-200" : "text-slate-700"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {data.profile.availabilityStatus || "Open to Work"}
              </span>
            )}
          </div>
        </header>

        {/* Main Two-Column Spread Stage */}
        <div className="flex-1 grid grid-cols-12 items-center px-8 xl:px-14 relative overflow-visible z-10">
          {/* Left 7 cols: Spring-Damped Pop-Art 3D DeckCards */}
          <div className="col-span-7 relative flex flex-col items-center justify-center h-full min-h-[520px] select-none">
            <motion.div
              style={{ x: deckCenterOffsetX }}
              className="relative w-full flex flex-col items-center justify-center"
            >
              {cardConfigs.map((card, i) => (
                <DeckCard
                  key={card.id}
                  config={card}
                  index={i}
                  vIndex={vIndex}
                  introTilt={introTilt}
                  isActive={activeIndex === i}
                  isIntroPlaying={isIntroPlaying}
                  isHovered3D={isHovering3D}
                  onHover3DChange={setIsHovering3D}
                  onSelect={scrollToSpreadIndex}
                  activeProjectId={currentProject?.id}
                  preferredName={preferredName}
                  enableWebGL={!prefersReducedMotion}
                  isCompactViewport={false}
                />
              ))}
            </motion.div>
          </div>

          {/* Right 5 cols: Editorial Spread with clear clearance from VerticalNavRail */}
          <div className="col-span-5 flex flex-col justify-center pl-4 pr-20 xl:pl-8 xl:pr-36 py-6 max-h-[82vh] overflow-y-auto no-scrollbar z-20">
            <AnimatePresence mode="wait">
              {!isIntroPlaying && activeIndex === 0 && (
                <CoverSection
                  key="cover"
                  profile={data.profile}
                  tags={data.skills.hardSkills.flatMap((c) => c.items).slice(0, 4)}
                  onExplore={() => scrollToSpreadIndex(1)}
                />
              )}

              {!isIntroPlaying && activeIndex === 1 && (
                <ProjectSpread
                  key="projects"
                  projects={data.projects}
                  activeProjectIdx={activeProjectIdx}
                  onProjectChange={setActiveProjectIdx}
                />
              )}

              {!isIntroPlaying && activeIndex === 2 && (
                <ExperiencePage key="experience" experiences={data.experiences} />
              )}

              {!isIntroPlaying && activeIndex === 3 && (
                <CredentialsSection
                  key="credentials"
                  educations={data.educations}
                  certifications={data.certifications}
                />
              )}

              {!isIntroPlaying && activeIndex === 4 && (
                <SkillsMatrix key="skills" skills={data.skills} />
              )}

              {!isIntroPlaying && activeIndex === 5 && (
                <FooterSection key="contact" profile={data.profile} />
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Editorial Footer Cue + Replay Intro */}
        <footer className="relative z-30 pb-4 px-10 xl:px-16 flex items-center justify-between text-[11px] font-mono">
          <div className="flex items-center gap-2.5 font-semibold">
            <span
              className="px-2.5 py-0.5 rounded-md font-bold"
              style={
                isIntroPlaying
                  ? { backgroundColor: "#FACC15", color: "#0F172A" }
                  : { backgroundColor: activeDef.card.bg, color: activeDef.card.text }
              }
            >
              {isIntroPlaying
                ? "REEL 06 → 01"
                : `0${activeIndex + 1} / 0${SPREAD_DEFINITIONS.length} · ${activeDef.label.toUpperCase()}`}
            </span>
          </div>

          <div
            className={`flex items-center gap-4 ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            <span>Scroll, click a card, or use ↑ ↓ ← → keys</span>
            {!prefersReducedMotion && !isIntroPlaying && (
              <button
                type="button"
                onClick={handleReplayIntro}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-colors ${
                  isDark
                    ? "border-white/25 bg-white/10 hover:bg-white/20 text-white"
                    : "border-slate-300 bg-white hover:bg-slate-900 hover:text-white text-slate-700"
                }`}
                title="Replay opening film"
              >
                <RotateCcw size={11} />
                <span>Replay Intro</span>
              </button>
            )}
          </div>
        </footer>
      </div>
    </main>
  );
};
