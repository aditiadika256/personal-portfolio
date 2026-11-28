import React from "react";
import { ArrowRight, FileDown } from "lucide-react";
import { CopyActionButton, EditorialSpread } from "./EditorialSpread";
import type { Profile } from "../../types/portfolio";

interface CoverSectionProps {
  profile: Profile;
  tags?: string[];
  onExplore?: () => void;
  skipAnimation?: boolean;
}

export const CoverSection: React.FC<CoverSectionProps> = ({
  profile,
  tags,
  onExplore,
  skipAnimation = false,
}) => {
  const displayName = profile.preferredName || profile.fullName || "Portfolio";
  const metrics = profile.metrics;

  return (
    <EditorialSpread
      spreadKey="cover-content"
      badge={`Overview · ${profile.editorialRole || "Data Scientist & AI"}`}
      meta={profile.location}
      tone="light"
      badgeClass="bg-blue-600/10 text-blue-700 border-blue-600/25"
      skipAnimation={skipAnimation}
    >
      <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-950 tracking-[-0.03em] leading-[0.98] text-balance">
        {displayName}
      </h1>

      {profile.editorialTitle && (
        <h2 className="font-sans text-lg sm:text-xl font-medium text-blue-700 leading-snug max-w-xl">
          {profile.editorialTitle}
        </h2>
      )}

      {profile.bio && (
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal max-w-[58ch]">
          {profile.bio}
        </p>
      )}

      {/* Recruiter Quick Proof Metrics */}
      {metrics && (
        <div className="flex flex-wrap gap-2 pt-0.5">
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-white text-slate-900 border border-slate-300 tabular-nums shadow-sm">
            GPA {metrics.gpaBachelor} S1 · {metrics.gpaAssociate} D3
          </span>
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-white text-slate-900 border border-slate-300 tabular-nums shadow-sm">
            {metrics.yearsExperience}+ Yrs Experience
          </span>
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-amber-100 text-slate-900 border border-amber-300 tabular-nums">
            BNSP Certified · {metrics.certificationsCount} Certs
          </span>
        </div>
      )}

      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {tags.map((tag, idx) => (
            <span
              key={tag}
              className={`px-2.5 py-0.5 rounded-md text-xs font-mono border font-medium ${
                idx === 0
                  ? "bg-blue-50 text-blue-800 border-blue-200"
                  : idx === 1
                  ? "bg-orange-50 text-orange-800 border-orange-200"
                  : "bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              #{tag.replace(/\s+/g, "")}
            </span>
          ))}
        </div>
      )}

      <div className="pt-2 flex flex-wrap items-center gap-3.5">
        <button
          type="button"
          onClick={onExplore}
          className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-mono text-xs sm:text-sm font-semibold tracking-wide transition-colors group shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600"
        >
          <span>Explore Case Studies</span>
          <ArrowRight
            size={16}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </button>

        {profile.pdfResumeUrl ? (
          <a
            href={profile.pdfResumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-mono hover:bg-slate-900 hover:text-white transition-colors"
          >
            <FileDown size={14} />
            <span>Download CV</span>
          </a>
        ) : (
          profile.email && (
            <CopyActionButton value={profile.email} label="Copy Email" tone="light" />
          )
        )}
      </div>
    </EditorialSpread>
  );
};
