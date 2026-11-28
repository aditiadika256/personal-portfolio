import React, { useCallback, useEffect, useId, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { SpreadTabItem, SpreadTone } from "./EditorialSpread";

interface SpreadCarouselProps {
  items: SpreadTabItem[];
  slides: React.ReactNode[];
  activeIndex: number;
  onChange: (index: number) => void;
  tone?: SpreadTone;
  activeBgClass?: string;
  ariaLabel: string;
  enableGlobalKeys?: boolean;
}

export const SpreadCarousel: React.FC<SpreadCarouselProps> = ({
  items,
  slides,
  activeIndex,
  onChange,
  tone = "light",
  activeBgClass = "bg-blue-600",
  ariaLabel,
  enableGlobalKeys = false,
}) => {
  const groupId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const isProgrammaticRef = useRef<boolean>(false);
  const programmaticTimerRef = useRef<number | null>(null);
  const rafScrollRef = useRef<number | null>(null);
  const activeIndexRef = useRef<number>(activeIndex);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const isDark = tone === "dark";
  const count = slides.length;
  const hasMultiple = count > 1;

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const scrollTrackToIndex = useCallback(
    (targetIdx: number, instant = false) => {
      const track = trackRef.current;
      if (!track) return;
      const slideWidth = track.clientWidth;
      if (slideWidth <= 0) return;

      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
      }

      isProgrammaticRef.current = true;
      track.scrollTo({
        left: targetIdx * slideWidth,
        behavior: instant || prefersReducedMotion ? "auto" : "smooth",
      });

      programmaticTimerRef.current = window.setTimeout(
        () => {
          isProgrammaticRef.current = false;
        },
        instant || prefersReducedMotion ? 50 : 420
      );
    },
    [prefersReducedMotion]
  );

  // Sync scroll position when activeIndex changes via arrows, tabs, or keyboard
  useEffect(() => {
    const track = trackRef.current;
    if (!track || track.clientWidth <= 0) return;
    const expectedLeft = activeIndex * track.clientWidth;
    if (Math.abs(track.scrollLeft - expectedLeft) > 8) {
      scrollTrackToIndex(activeIndex);
    }
  }, [activeIndex, scrollTrackToIndex]);

  // Keep slide alignment intact when viewport or container resizes
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const ro = new ResizeObserver(() => {
      if (!track || track.clientWidth <= 0) return;
      track.scrollTo({
        left: activeIndexRef.current * track.clientWidth,
        behavior: "auto",
      });
    });
    ro.observe(track);

    return () => {
      ro.disconnect();
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
      }
      if (rafScrollRef.current !== null) {
        cancelAnimationFrame(rafScrollRef.current);
      }
    };
  }, []);

  const handleTrackScroll = () => {
    if (isProgrammaticRef.current) return;
    if (rafScrollRef.current !== null) {
      cancelAnimationFrame(rafScrollRef.current);
    }
    rafScrollRef.current = requestAnimationFrame(() => {
      const track = trackRef.current;
      if (!track || track.clientWidth <= 0) return;
      const nextIdx = Math.max(
        0,
        Math.min(count - 1, Math.round(track.scrollLeft / track.clientWidth))
      );
      if (nextIdx !== activeIndexRef.current) {
        onChange(nextIdx);
      }
    });
  };

  const goPrev = useCallback(() => {
    if (!hasMultiple) return;
    const prevIdx = (activeIndexRef.current - 1 + count) % count;
    onChange(prevIdx);
  }, [count, hasMultiple, onChange]);

  const goNext = useCallback(() => {
    if (!hasMultiple) return;
    const nextIdx = (activeIndexRef.current + 1) % count;
    onChange(nextIdx);
  }, [count, hasMultiple, onChange]);

  useEffect(() => {
    if (!enableGlobalKeys || !hasMultiple) return;

    const onWindowKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  }, [enableGlobalKeys, goNext, goPrev, hasMultiple]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!hasMultiple || enableGlobalKeys) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <div
      role="region"
      aria-roledescription={hasMultiple ? "carousel" : undefined}
      aria-label={ariaLabel}
      tabIndex={hasMultiple ? 0 : undefined}
      onKeyDown={handleKeyDown}
      className="flex flex-col gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-2xl"
    >
      {/* Carousel Stage with Edge-Floating Semi-Transparent Arrows */}
      <div className={`relative ${hasMultiple ? "px-10 sm:px-11" : ""}`}>
        {hasMultiple && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous item"
            className={`absolute left-0 top-1/2 -translate-y-1/2 z-20 size-8 sm:size-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-all opacity-75 hover:opacity-100 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isDark
                ? "bg-white/15 hover:bg-white/30 text-white border-white/25"
                : "bg-slate-900/10 hover:bg-slate-900/20 text-slate-900 border-slate-900/20"
            }`}
          >
            <ChevronLeft size={18} />
          </button>
        )}

        {/* Horizontal Scroll-Snap Track */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="flex w-full overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth"
        >
          {slides.map((slide, idx) => (
            <div
              key={items[idx]?.id ?? idx}
              aria-hidden={idx !== activeIndex}
              className="w-full shrink-0 snap-center px-0.5"
            >
              {slide}
            </div>
          ))}
        </div>

        {hasMultiple && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next item"
            className={`absolute right-0 top-1/2 -translate-y-1/2 z-20 size-8 sm:size-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-all opacity-75 hover:opacity-100 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isDark
                ? "bg-white/15 hover:bg-white/30 text-white border-white/25"
                : "bg-slate-900/10 hover:bg-slate-900/20 text-slate-900 border-slate-900/20"
            }`}
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>

      {/* Interactive Tabs + Guest Wayfinding Counter & Swipe Hint */}
      {hasMultiple && (
        <div className="flex flex-col gap-2 pt-1">
          <div className="flex items-center justify-between gap-3 text-[11px] font-mono">
            <span
              aria-live="polite"
              className={`tabular-nums font-semibold ${
                isDark ? "text-slate-200" : "text-slate-800"
              }`}
            >
              {activeIndex + 1} / {count}
            </span>
            <span className={isDark ? "text-slate-400" : "text-slate-500"}>
              Swipe, use ← → keys, or click arrows
            </span>
          </div>

          <div
            role="tablist"
            aria-label={ariaLabel}
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          >
            {items.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => onChange(idx)}
                  className={`relative px-3 py-1.5 rounded-full text-[11px] font-mono transition-colors whitespace-nowrap inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? "text-white font-semibold"
                      : isDark
                      ? "text-slate-200 hover:text-white bg-white/10 border border-white/15"
                      : "text-slate-700 hover:text-slate-950 bg-white border border-slate-200 shadow-sm"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`spread-tab-pill-${groupId}`}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className={`absolute inset-0 rounded-full shadow-sm -z-0 ${activeBgClass}`}
                      aria-hidden="true"
                    />
                  )}
                  {item.icon && <span className="relative z-10">{item.icon}</span>}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
