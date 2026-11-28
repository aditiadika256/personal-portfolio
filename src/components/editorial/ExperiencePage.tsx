import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { EditorialSpread } from "./EditorialSpread";
import { SpreadCarousel } from "./SpreadCarousel";
import type { Experience } from "../../types/portfolio";

interface ExperiencePageProps {
  experiences: Experience[];
  activeExpIdx?: number;
  onExpChange?: (index: number) => void;
  skipAnimation?: boolean;
}

const getInstitutionShort = (inst?: string): string => {
  if (!inst) return "Experience";
  const parenMatch = inst.match(/\(([^)]+)\)/);
  if (parenMatch && parenMatch[1].length <= 8) return parenMatch[1].toUpperCase();
  const firstAcronym = inst.match(/\b[A-Z]{2,}\b/);
  if (firstAcronym) return firstAcronym[0].toUpperCase();
  const words = inst.split(/[–,]/)[0].trim();
  return words.length > 14 ? words.slice(0, 14) : words;
};

export const ExperiencePage: React.FC<ExperiencePageProps> = ({
  experiences,
  activeExpIdx: externalIdx,
  onExpChange,
  skipAnimation = false,
}) => {
  const [internalIdx, setInternalIdx] = useState<number>(0);
  const activeIdx = externalIdx !== undefined ? externalIdx : internalIdx;

  const setIndex = (idx: number) => {
    if (onExpChange) onExpChange(idx);
    else setInternalIdx(idx);
  };

  const currentExp = experiences[activeIdx] || experiences[0];
  if (!currentExp) return null;

  const meta = currentExp.location
    ? `${currentExp.location} • ${currentExp.period}`
    : currentExp.period;

  return (
    <EditorialSpread
      spreadKey="experience-spread"
      badge={`Experience · ${currentExp.institution}`}
      meta={meta}
      tone="light"
      badgeClass="bg-orange-600/10 text-orange-800 border-orange-600/25"
      skipAnimation={skipAnimation}
    >
      <SpreadCarousel
        ariaLabel="Browse career and research experiences"
        tone="light"
        activeBgClass="bg-orange-700"
        activeIndex={activeIdx}
        onChange={setIndex}
        enableGlobalKeys={!skipAnimation}
        items={experiences.map((exp, idx) => ({
          id: exp.id || String(idx),
          label: `${getInstitutionShort(exp.institution)} · ${exp.role}`,
        }))}
        slides={experiences.map((exp) => (
          <div className="flex flex-col gap-3">
            <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-950 tracking-[-0.03em] leading-none">
              {getInstitutionShort(exp.institution)}
            </h2>

            <h3 className="font-sans text-lg sm:text-xl font-semibold text-orange-700 leading-snug">
              {exp.role}
            </h3>

            {exp.department && (
              <p className="text-xs font-mono text-slate-600 font-medium">
                {exp.department}
              </p>
            )}

            {exp.description && (
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal max-w-[58ch]">
                {exp.description}
              </p>
            )}

            {exp.achievements && exp.achievements.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-0.5">
                {exp.achievements.slice(0, 3).map((ach, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                    <CheckCircle2 size={14} className="text-orange-600 mt-0.5 shrink-0" />
                    <span>{ach}</span>
                  </div>
                ))}
              </div>
            )}

            {exp.technologies && exp.technologies.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {exp.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-white text-slate-800 border border-slate-200 font-medium shadow-sm"
                  >
                    #{tech}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      />
    </EditorialSpread>
  );
};
