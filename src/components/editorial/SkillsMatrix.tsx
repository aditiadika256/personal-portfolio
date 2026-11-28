import React, { useState } from "react";
import { Cpu, BarChart3, Code2, Network } from "lucide-react";
import { EditorialSpread } from "./EditorialSpread";
import { SpreadCarousel } from "./SpreadCarousel";
import type { SkillMatrix } from "../../types/portfolio";

interface SkillsMatrixProps {
  skills: SkillMatrix;
  skipAnimation?: boolean;
}

export const SkillsMatrix: React.FC<SkillsMatrixProps> = ({
  skills,
  skipAnimation = false,
}) => {
  const [selectedCatIdx, setSelectedCatIdx] = useState<number>(0);
  const currentSkillCat = skills.hardSkills[selectedCatIdx] || skills.hardSkills[0];

  const getCategoryIcon = (category: string) => {
    const lower = category.toLowerCase();
    if (lower.includes("intelligence") || lower.includes("ai")) return <Cpu size={13} />;
    if (lower.includes("analytic") || lower.includes("data")) return <BarChart3 size={13} />;
    if (lower.includes("program") || lower.includes("database")) return <Code2 size={13} />;
    return <Network size={13} />;
  };

  return (
    <EditorialSpread
      spreadKey="skills-spread"
      badge={`Skills · ${currentSkillCat?.category || "Technical Stack"}`}
      meta={`${currentSkillCat?.items.length ?? 0} Core Capabilities`}
      tone="light"
      badgeClass="bg-teal-700/10 text-teal-800 border-teal-700/25"
      skipAnimation={skipAnimation}
    >
      <SpreadCarousel
        ariaLabel="Browse technical skill categories"
        tone="light"
        activeBgClass="bg-teal-700"
        activeIndex={selectedCatIdx}
        onChange={setSelectedCatIdx}
        enableGlobalKeys={!skipAnimation}
        items={skills.hardSkills.map((cat) => ({
          id: cat.category,
          label: cat.category,
          icon: getCategoryIcon(cat.category),
        }))}
        slides={skills.hardSkills.map((cat) => (
          <div className="flex flex-col gap-3">
            <h2 className="font-editorial text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-950 tracking-[-0.03em] leading-none">
              Stack
            </h2>

            <h3 className="font-sans text-lg sm:text-xl font-semibold text-teal-800 leading-snug">
              {cat.category}
            </h3>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal max-w-[54ch]">
              Applied technical proficiency across {cat.category.toLowerCase()} workflows.
            </p>

            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {cat.items.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-md text-xs font-mono bg-white text-slate-800 border border-teal-200 font-medium shadow-sm"
                >
                  #{skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      />

      {skills.softSkills && skills.softSkills.length > 0 && (
        <div className="pt-3 border-t border-slate-200">
          <p className="text-[10px] font-mono text-slate-600 uppercase tracking-wider mb-2">
            Core Professional Strengths
          </p>
          <div className="flex flex-wrap gap-1.5">
            {skills.softSkills.map((softSkill) => (
              <span
                key={softSkill}
                className="px-2.5 py-0.5 rounded-md text-[11px] font-sans bg-teal-50 text-teal-900 border border-teal-200"
              >
                {softSkill}
              </span>
            ))}
          </div>
        </div>
      )}
    </EditorialSpread>
  );
};
