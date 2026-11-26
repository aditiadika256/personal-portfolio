import React from "react";
import { SPREAD_DEFINITIONS } from "../editorial/spreadDefinitions";
import type { HologramSpreadType } from "../3d/HologramFallback";

interface VerticalNavRailProps {
  activeSection: HologramSpreadType;
  isDark?: boolean;
  onSelectSection: (sectionId: HologramSpreadType) => void;
}

export const VerticalNavRail: React.FC<VerticalNavRailProps> = ({
  activeSection,
  isDark = false,
  onSelectSection,
}) => {
  return (
    <aside
      aria-label="Spread Navigation"
      className="fixed right-4 xl:right-6 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-end"
    >
      <div
        className={`flex flex-col items-end gap-1.5 py-2.5 px-2 rounded-2xl backdrop-blur-md border shadow-md transition-colors duration-300 ${
          isDark
            ? "bg-slate-950/75 border-white/15"
            : "bg-white/90 border-slate-300"
        }`}
      >
        {SPREAD_DEFINITIONS.map((sec, idx) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSection(sec.id)}
              aria-current={isActive ? "step" : undefined}
              aria-label={`Jump to ${sec.label}`}
              style={
                isActive
                  ? { backgroundColor: sec.card.bg, color: sec.card.text }
                  : undefined
              }
              className={`group flex items-center gap-2 px-2.5 py-1 rounded-xl text-[10px] font-mono uppercase tracking-wider transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isActive
                  ? "font-bold shadow-sm"
                  : isDark
                  ? "text-slate-300 hover:text-white hover:bg-white/10"
                  : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
              }`}
            >
              <span className={isActive ? "inline" : "hidden xl:inline opacity-75 group-hover:opacity-100"}>
                {sec.label}
              </span>
              <span
                className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-bold ${
                  isActive ? "opacity-90" : "opacity-70"
                }`}
              >
                0{idx + 1}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
