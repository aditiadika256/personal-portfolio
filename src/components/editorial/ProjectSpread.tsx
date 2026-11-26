import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import { GithubIcon } from "../icons/SocialIcons";
import { EditorialSpread, SpreadTabs } from "./EditorialSpread";
import type { Project } from "../../types/portfolio";

interface ProjectSpreadProps {
  projects: Project[];
  activeProjectIdx?: number;
  onProjectChange?: (index: number) => void;
  skipAnimation?: boolean;
}

export const ProjectSpread: React.FC<ProjectSpreadProps> = ({
  projects,
  activeProjectIdx: externalIdx,
  onProjectChange,
  skipAnimation = false,
}) => {
  const [internalIdx, setInternalIdx] = useState<number>(0);
  const activeIdx = externalIdx !== undefined ? externalIdx : internalIdx;

  const setIndex = (idx: number) => {
    if (onProjectChange) onProjectChange(idx);
    else setInternalIdx(idx);
  };

  const currentProject = projects[activeIdx] || projects[0];
  if (!currentProject) return null;

  const isKpknl = currentProject.id.toLowerCase().includes("kpknl");
  const meta = currentProject.organization
    ? `${currentProject.organization} • ${currentProject.period}`
    : currentProject.period;

  return (
    <EditorialSpread
      spreadKey={`projects-${currentProject.id || activeIdx}`}
      badge={`Projects · ${currentProject.category || "Case Study"}`}
      meta={meta}
      tone="dark"
      badgeClass={
        isKpknl
          ? "bg-sky-500/15 text-sky-300 border-sky-400/35"
          : "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
      }
      skipAnimation={skipAnimation}
    >
      <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-[-0.025em] leading-[1.08] text-balance">
        {currentProject.title}
      </h2>

      {currentProject.summary && (
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-normal max-w-[58ch]">
          {currentProject.summary}
        </p>
      )}

      {currentProject.highlights && currentProject.highlights.length > 0 && (
        <ul className="text-xs sm:text-sm font-sans text-slate-200 space-y-1.5 list-disc list-inside">
          {currentProject.highlights.slice(0, 3).map((item, idx) => (
            <li key={idx} className="leading-snug">
              {item}
            </li>
          ))}
        </ul>
      )}

      {currentProject.tags && currentProject.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {currentProject.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-white/10 text-slate-100 border border-white/15"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="pt-2 flex flex-wrap items-center gap-3">
        {currentProject.liveUrl || currentProject.githubUrl ? (
          <>
            <a
              href={currentProject.liveUrl || currentProject.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs font-semibold text-white transition-colors group ${
                isKpknl ? "bg-sky-600 hover:bg-sky-500" : "bg-emerald-600 hover:bg-emerald-500"
              }`}
            >
              <span>Open Case Study</span>
              <ArrowRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </a>
            {currentProject.githubUrl && (
              <a
                href={currentProject.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white hover:text-slate-950 transition-colors"
                aria-label="Inspect Source Code on GitHub"
              >
                <GithubIcon size={16} />
              </a>
            )}
          </>
        ) : (
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-[11px] font-mono bg-white/10 text-slate-200 border border-white/15">
            Institutional / Research Case Study
          </span>
        )}
      </div>

      <SpreadTabs
        ariaLabel="Select project case study"
        tone="dark"
        activeBgClass={isKpknl ? "bg-sky-600" : "bg-emerald-700"}
        activeIndex={activeIdx}
        onChange={setIndex}
        items={projects.map((proj, idx) => ({
          id: proj.id || String(idx),
          label: `${idx + 1}. ${proj.title.length > 26 ? `${proj.title.slice(0, 26)}…` : proj.title}`,
        }))}
      />
    </EditorialSpread>
  );
};
