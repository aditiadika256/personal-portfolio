import { Suspense, lazy, useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { X } from "lucide-react";
import { usePortfolioData } from "./hooks/usePortfolioData";
import { DeckStage, type ScrollRequest } from "./components/editorial/DeckStage";
import { SPREAD_DEFINITIONS } from "./components/editorial/spreadDefinitions";
import { VerticalNavRail } from "./components/layout/VerticalNavRail";
import { FloatingActionMenu } from "./components/layout/FloatingActionMenu";
import type { HologramSpreadType } from "./components/3d/HologramFallback";

const LazyFirebaseTester = lazy(() =>
  import("./components/FirebaseTester").then((m) => ({ default: m.FirebaseTester }))
);

export function App() {
  const { data, isFallback, refetch } = usePortfolioData();
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [dismissFallbackPill, setDismissFallbackPill] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<HologramSpreadType>("cover");
  const [scrollRequest, setScrollRequest] = useState<ScrollRequest | null>(null);

  const handleSelectSection = (sectionId: HologramSpreadType) => {
    setActiveSection(sectionId);
    setScrollRequest((prev) => ({ sectionId, seq: (prev?.seq ?? 0) + 1 }));
  };

  useEffect(() => {
    if (!showAdminModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowAdminModal(false);
        refetch();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showAdminModal, refetch]);

  const activeDef = SPREAD_DEFINITIONS.find((s) => s.id === activeSection);
  const isDark = activeDef?.theme === "dark";

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full min-h-screen bg-canvas text-ink font-sans">
        <VerticalNavRail
          activeSection={activeSection}
          isDark={isDark}
          onSelectSection={handleSelectSection}
        />

        {isFallback && !dismissFallbackPill && (
          <div className="fixed bottom-14 right-4 xl:right-6 z-40 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 text-slate-100 backdrop-blur-md border border-white/15 text-[11px] font-mono shadow-md">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
            <span>Offline snapshot active</span>
            <button
              type="button"
              onClick={() => setDismissFallbackPill(true)}
              aria-label="Dismiss offline notice"
              className="text-slate-400 hover:text-white ml-1"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <FloatingActionMenu
          onOpenAdmin={() => setShowAdminModal(true)}
          onJumpToContact={() => handleSelectSection("contact")}
          pdfUrl={data.profile.pdfResumeUrl}
        />

        <DeckStage
          data={data}
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          scrollRequest={scrollRequest}
        />

        {showAdminModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Firebase Connection & Migration Tool"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowAdminModal(false);
                refetch();
              }
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          >
            <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setShowAdminModal(false);
                  refetch();
                }}
                className="sticky float-right top-0 p-2 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>

              <Suspense
                fallback={
                  <div className="py-12 text-center font-mono text-sm text-slate-700">
                    Loading database tools...
                  </div>
                }
              >
                <LazyFirebaseTester />
              </Suspense>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}

export default App;
