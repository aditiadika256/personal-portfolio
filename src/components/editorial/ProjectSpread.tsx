import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import { GithubIcon } from "../icons/SocialIcons";
import { EditorialSpread } from "./EditorialSpread";
import { SpreadCarousel } from "./SpreadCarousel";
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
      spreadKey="projects-spread"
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
      <SpreadCarousel
        ariaLabel="Browse project case studies"
        tone="dark"
        activeBgClass={isKpknl ? "bg-sky-600" : "bg-emerald-700"}
        activeIndex={activeIdx}
        onChange={setIndex}
        enableGlobalKeys={!skipAnimation}
        items={projects.map((proj, idx) => ({
          id: proj.id || String(idx),
          label: `${idx + 1}. ${proj.title.length > 24 ? `${proj.title.slice(0, 24)}…` : proj.title}`,
        }))}
        slides={projects.map((proj) => {
          const slideIsKpknl = proj.id.toLowerCase().includes("kpknl");
          return (
            <div className="flex flex-col gap-3.5">
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold text-white tracking-[-0.025em] leading-[1.08] text-balance">
                {proj.title}
              </h2>

              {proj.summary && (
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-normal max-w-[58ch]">
                  {proj.summary}
                </p>
              )}

              {proj.highlights && proj.highlights.length > 0 && (
                <ul className="text-xs sm:text-sm font-sans text-slate-200 flex flex-col gap-1.5 list-disc list-inside">
                  {proj.highlights.slice(0, 3).map((item, idx) => (
                    <li key={idx} className="leading-snug">
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              {proj.tags && proj.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {proj.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-white/10 text-slate-100 border border-white/15"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-1 flex flex-wrap items-center gap-3">
                {proj.liveUrl || proj.githubUrl ? (
                  <>
                    <a
                      href={proj.liveUrl || proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs font-semibold text-white transition-colors group ${
                        slideIsKpknl ? "bg-sky-600 hover:bg-sky-500" : "bg-emerald-600 hover:bg-emerald-500"
                      }`}
                    >
                      <span>Open Case Study</span>
                      <ArrowRight
                        size={15}
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </a>
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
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
            </div>
          );
        })}
      />
    </EditorialSpread>
  );
};
