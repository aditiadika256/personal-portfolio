import React from "react";
import { Award, Briefcase, Code2, Cpu, Layers, Send, Sparkles } from "lucide-react";

export type HologramSpreadType =
  | "cover"
  | "projects"
  | "experience"
  | "credentials"
  | "skills"
  | "contact";

interface HologramFallbackProps {
  spread: HologramSpreadType;
  projectId?: string;
  label?: string;
}

const SPREAD_META: Record<
  HologramSpreadType,
  {
    title: string;
    subtitle: string;
    ringColor: string;
    badgeBg: string;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
  }
> = {
  cover: {
    title: "Spatial Portrait",
    subtitle: "Data Science & AI",
    ringColor: "#FACC15",
    badgeBg: "#0F172A",
    Icon: Sparkles,
  },
  projects: {
    title: "Case Study Model",
    subtitle: "Interactive Prototype",
    ringColor: "#0F172A",
    badgeBg: "#0F172A",
    Icon: Cpu,
  },
  experience: {
    title: "Research & Impact",
    subtitle: "Applied Systems",
    ringColor: "#FFFBEB",
    badgeBg: "#0F172A",
    Icon: Briefcase,
  },
  credentials: {
    title: "Verified Record",
    subtitle: "Certifications & Degrees",
    ringColor: "#0F172A",
    badgeBg: "#0F172A",
    Icon: Award,
  },
  skills: {
    title: "Capability Matrix",
    subtitle: "Core Engineering Stack",
    ringColor: "#5EEAD4",
    badgeBg: "#0F172A",
    Icon: Code2,
  },
  contact: {
    title: "Direct Dispatch",
    subtitle: "Open for Collaboration",
    ringColor: "#FACC15",
    badgeBg: "#0F172A",
    Icon: Send,
  },
};

export const HologramFallback: React.FC<HologramFallbackProps> = ({
  spread,
  projectId,
  label,
}) => {
  const meta = SPREAD_META[spread];
  const isKpknl = spread === "projects" && projectId?.toLowerCase().includes("kpknl");
  const Icon = isKpknl ? Layers : meta.Icon;

  return (
    <div
      className="w-full h-full min-h-[200px] flex items-center justify-center p-6 select-none"
      aria-hidden="true"
    >
      <div className="relative flex flex-col items-center justify-center text-center gap-3">
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
          <div
            className="absolute inset-0 rounded-full border-2"
            style={{ borderColor: meta.ringColor }}
          />
          <div
            className="absolute inset-3 rounded-full border-2 border-dashed"
            style={{ borderColor: meta.ringColor }}
          />
          <div
            className="relative w-14 h-14 rounded-2xl border-2 border-white flex items-center justify-center shadow-[4px_4px_0px_#0F172A]"
            style={{ backgroundColor: meta.badgeBg }}
          >
            <Icon size={26} className="text-white" />
          </div>
        </div>

        <div className="space-y-0.5">
          <p className="font-mono text-[11px] uppercase tracking-widest text-slate-950 font-bold bg-white/90 px-2.5 py-0.5 rounded-md border border-slate-900">
            {label || meta.title}
          </p>
          <p className="font-mono text-[10px] text-slate-900 font-semibold">
            {isKpknl ? "Enterprise DAMS System" : meta.subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};
