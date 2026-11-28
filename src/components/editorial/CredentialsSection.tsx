import React, { useState } from "react";
import { EditorialSpread } from "./EditorialSpread";
import { SpreadCarousel } from "./SpreadCarousel";
import type { Education, Certification } from "../../types/portfolio";

interface CredentialsSectionProps {
  educations: Education[];
  certifications: Certification[];
  skipAnimation?: boolean;
}

export const CredentialsSection: React.FC<CredentialsSectionProps> = ({
  educations,
  certifications,
  skipAnimation = false,
}) => {
  const [tabIdx, setTabIdx] = useState<number>(0);
  const credentialTab = tabIdx === 0 ? "certifications" : "education";

  const certificationsSlide = (
    <div className="flex flex-col gap-3">
      <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-[-0.03em] leading-none">
        Accreditation
      </h2>

      <div className="flex flex-col gap-2.5 max-h-[40vh] overflow-y-auto pr-1 no-scrollbar pt-1">
        {certifications.map((cert) => (
          <div
            key={cert.id}
            className="p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-amber-400/45 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <h4 className="font-sans font-semibold text-sm text-white">
                  {cert.name}
                </h4>
                <p className="text-xs font-mono text-slate-300">{cert.issuer}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/30">
                  {cert.issueYear}
                </span>
                {cert.category && (
                  <p className="text-[9px] font-mono text-slate-400 mt-1 uppercase">
                    {cert.category}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const educationSlide = (
    <div className="flex flex-col gap-3">
      <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-[-0.03em] leading-none">
        Academia
      </h2>

      <div className="flex flex-col gap-2.5 max-h-[40vh] overflow-y-auto pr-1 no-scrollbar pt-1">
        {educations.map((edu) => (
          <div
            key={edu.id}
            className="p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-400/45 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <h4 className="font-sans font-semibold text-sm text-white">
                  {edu.degree}
                </h4>
                <p className="text-xs font-mono text-slate-300">
                  {edu.institution} • {edu.period}
                </p>
              </div>
              {edu.gpa && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 font-bold shrink-0 tabular-nums">
                  GPA {edu.gpa}
                </span>
              )}
            </div>
            {edu.finalProject && (
              <div className="mt-2 pt-2 border-t border-white/10">
                <p className="text-[11px] font-sans text-slate-200 leading-snug">
                  <span className="font-semibold text-amber-300">Final Project:</span>{" "}
                  {edu.finalProject.title}
                </p>
                {edu.finalProject.domain && (
                  <p className="text-[9px] font-mono text-slate-400 mt-0.5">
                    Domain: {edu.finalProject.domain}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <EditorialSpread
      spreadKey="credentials-spread"
      badge={
        credentialTab === "certifications"
          ? `Credentials · ${certifications.length} Verified Certs`
          : `Credentials · ${educations.length} Academic Degrees`
      }
      meta="Official Record"
      tone="dark"
      badgeClass="bg-amber-500/15 text-amber-300 border-amber-400/35"
      skipAnimation={skipAnimation}
    >
      <SpreadCarousel
        ariaLabel="Switch between certifications and education"
        tone="dark"
        activeBgClass="bg-amber-700"
        activeIndex={tabIdx}
        onChange={setTabIdx}
        enableGlobalKeys={!skipAnimation}
        items={[
          { id: "certifications", label: `Certifications (${certifications.length})` },
          { id: "education", label: `Education (${educations.length})` },
        ]}
        slides={[certificationsSlide, educationSlide]}
      />
    </EditorialSpread>
  );
};
