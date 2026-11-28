import React, { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Activity, Layers, Sliders, Sparkles, X } from "lucide-react";
import type { Project } from "../../types/portfolio";

interface ProjectLabModalProps {
  project: Project;
  onClose: () => void;
}

type PlantPresetId = "healthy" | "mild" | "severe";

interface PlantPreset {
  id: PlantPresetId;
  label: string;
  description: string;
  baseNdvi: number;
  cells: number[]; // 48 illustrative canopy patch NDVI values (-0.1 to 0.92)
}

const PLANT_PRESETS: PlantPreset[] = [
  {
    id: "healthy",
    label: "Healthy Canopy",
    description: "Dense chlorophyll reflectance in NIR band; uniform high NDVI across leaf clusters.",
    baseNdvi: 0.76,
    cells: [
      0.68, 0.74, 0.79, 0.82, 0.81, 0.77, 0.73, 0.65,
      0.72, 0.81, 0.86, 0.88, 0.87, 0.84, 0.78, 0.71,
      0.75, 0.84, 0.89, 0.91, 0.88, 0.85, 0.81, 0.74,
      0.73, 0.82, 0.87, 0.89, 0.86, 0.82, 0.77, 0.69,
      0.69, 0.76, 0.81, 0.83, 0.80, 0.76, 0.72, 0.64,
      0.61, 0.68, 0.72, 0.74, 0.71, 0.67, 0.63, 0.58,
    ],
  },
  {
    id: "mild",
    label: "Mild Nutrient Stress",
    description: "Patchy chlorosis emerging along outer leaf margins; moderate drop in NIR/Red ratio.",
    baseNdvi: 0.49,
    cells: [
      0.34, 0.41, 0.48, 0.54, 0.52, 0.44, 0.37, 0.31,
      0.40, 0.51, 0.61, 0.65, 0.62, 0.53, 0.42, 0.36,
      0.43, 0.56, 0.64, 0.67, 0.59, 0.48, 0.39, 0.33,
      0.38, 0.49, 0.55, 0.58, 0.50, 0.41, 0.35, 0.29,
      0.33, 0.42, 0.47, 0.46, 0.40, 0.36, 0.31, 0.27,
      0.28, 0.35, 0.39, 0.38, 0.34, 0.30, 0.26, 0.24,
    ],
  },
  {
    id: "severe",
    label: "Severe Leaf Wilt",
    description: "Strong Red absorption loss and structural wilting; large zones fall below stress threshold.",
    baseNdvi: 0.24,
    cells: [
      0.12, 0.18, 0.22, 0.26, 0.24, 0.19, 0.14, 0.09,
      0.16, 0.24, 0.32, 0.36, 0.33, 0.25, 0.18, 0.12,
      0.19, 0.28, 0.35, 0.39, 0.31, 0.22, 0.16, 0.11,
      0.15, 0.23, 0.29, 0.31, 0.26, 0.19, 0.14, 0.08,
      0.11, 0.17, 0.21, 0.23, 0.18, 0.14, 0.10, 0.06,
      0.08, 0.13, 0.16, 0.17, 0.14, 0.10, 0.07, 0.05,
    ],
  },
];

type DivisionId = "all" | "lelang" | "kekayaan" | "umum";
type LoadMode = "normal" | "peak";

interface DivisionTelemetry {
  id: DivisionId;
  label: string;
  submitted: number;
  inReview: number;
  verified: number;
  archived: number;
  avgHours: number;
}

const DAMS_DATA: Record<DivisionId, DivisionTelemetry> = {
  all: {
    id: "all",
    label: "All Units",
    submitted: 142,
    inReview: 28,
    verified: 104,
    archived: 96,
    avgHours: 3.4,
  },
  lelang: {
    id: "lelang",
    label: "Lelang",
    submitted: 54,
    inReview: 9,
    verified: 41,
    archived: 38,
    avgHours: 2.9,
  },
  kekayaan: {
    id: "kekayaan",
    label: "Kekayaan Negara",
    submitted: 48,
    inReview: 12,
    verified: 33,
    archived: 31,
    avgHours: 3.8,
  },
  umum: {
    id: "umum",
    label: "Umum & TI",
    submitted: 40,
    inReview: 7,
    verified: 30,
    archived: 27,
    avgHours: 3.1,
  },
};

function getCellColor(ndvi: number, blendPct: number, threshold: number): string {
  // Blend 0 = RGN false-color palette (crimson/olive/rose); Blend 100 = NDVI flat Pop-Art scale
  if (blendPct < 45) {
    if (ndvi >= threshold + 0.15) return "#BE123C"; // Strong NIR reflects crimson in RGN false-color
    if (ndvi >= threshold) return "#E11D48";
    if (ndvi >= threshold - 0.15) return "#CA8A04";
    return "#57534E";
  }
  if (ndvi >= threshold + 0.15) return "#10B981"; // Healthy high NDVI
  if (ndvi >= threshold) return "#34D399";
  if (ndvi >= threshold - 0.15) return "#FACC15"; // Mild stress
  return "#EF4444"; // Stressed / low NDVI
}

const BrinNdviLab: React.FC = () => {
  const [presetId, setPresetId] = useState<PlantPresetId>("healthy");
  const [spectralBlend, setSpectralBlend] = useState<number>(85);
  const [threshold, setThreshold] = useState<number>(0.45);

  const preset = PLANT_PRESETS.find((p) => p.id === presetId) || PLANT_PRESETS[0];

  const stats = useMemo(() => {
    const stressedCount = preset.cells.filter((v) => v < threshold).length;
    const healthyPct = Math.round(((preset.cells.length - stressedCount) / preset.cells.length) * 100);
    const meanNdvi =
      preset.cells.reduce((sum, val) => sum + val, 0) / preset.cells.length;

    // Illustrative CNN-EfficientNetB3 class probabilities responsive to canopy & threshold
    const rawHealthy = Math.max(0.04, Math.min(0.95, healthyPct / 100));
    const rawSevere = Math.max(0.03, meanNdvi < 0.35 ? 0.76 - meanNdvi : (1 - rawHealthy) * 0.38);
    const rawMild = Math.max(0.04, 1 - rawHealthy * 0.72 - rawSevere * 0.5);
    const total = rawHealthy + rawMild + rawSevere;

    const probs = [
      { label: "Healthy", pct: Math.round((rawHealthy / total) * 100), color: "#10B981" },
      { label: "Mild Stress", pct: Math.round((rawMild / total) * 100), color: "#FACC15" },
      { label: "Severe Stress", pct: Math.round((rawSevere / total) * 100), color: "#EF4444" },
    ];
    const predicted = [...probs].sort((a, b) => b.pct - a.pct)[0];

    return { meanNdvi, healthyPct, stressedCount, probs, predicted };
  }, [preset, threshold]);

  return (
    <div className="flex flex-col gap-5">
      {/* Sample Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {PLANT_PRESETS.map((item) => {
            const active = item.id === presetId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPresetId(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border-2 transition-colors ${
                  active
                    ? "bg-emerald-400 text-slate-950 border-slate-950 shadow-[3px_3px_0px_#0F172A]"
                    : "bg-slate-800 text-slate-200 border-slate-700 hover:border-emerald-400"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-mono text-emerald-300 tabular-nums">
          Mean NDVI: {stats.meanNdvi.toFixed(2)}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Left: Procedural Multispectral Patch Grid */}
        <div className="md:col-span-6 p-4 rounded-2xl bg-slate-900 border-2 border-slate-700 flex flex-col gap-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-300">
            <span>{spectralBlend < 45 ? "RGN False-Color Input" : "NDVI Vegetation Map"}</span>
            <span className="tabular-nums text-emerald-300">{stats.healthyPct}% above threshold</span>
          </div>

          <div
            className="grid grid-cols-8 gap-1.5 p-2 rounded-xl bg-slate-950 border border-slate-800"
            role="img"
            aria-label={`Simulated 8 by 6 canopy multispectral map for ${preset.label}`}
          >
            {preset.cells.map((val, idx) => (
              <div
                key={idx}
                title={`Patch ${idx + 1}: NDVI ${val.toFixed(2)}`}
                className="aspect-square rounded transition-colors duration-300"
                style={{ backgroundColor: getCellColor(val, spectralBlend, threshold) }}
              />
            ))}
          </div>

          <p className="text-xs font-sans text-slate-300 leading-relaxed">
            {preset.description}
          </p>
        </div>

        {/* Right: Controls + CNN Softmax Output */}
        <div className="md:col-span-6 flex flex-col gap-4">
          <div className="p-4 rounded-2xl bg-slate-900 border-2 border-slate-700 flex flex-col gap-3.5">
            <label className="flex flex-col gap-1.5 text-xs font-mono text-slate-200">
              <div className="flex justify-between">
                <span>Spectral Mode (RGN ↔ NDVI)</span>
                <span className="tabular-nums text-emerald-300">{spectralBlend}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={spectralBlend}
                onChange={(e) => setSpectralBlend(Number(e.target.value))}
                className="accent-emerald-400 cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-mono text-slate-200">
              <div className="flex justify-between">
                <span>Stress Cutoff Threshold</span>
                <span className="tabular-nums text-amber-300">{threshold.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={0.75}
                step={0.05}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="accent-amber-400 cursor-pointer"
              />
            </label>
          </div>

          {/* CNN-EfficientNetB3 Inference Readout */}
          <div className="p-4 rounded-2xl bg-slate-900 border-2 border-slate-700 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300">
                CNN-EfficientNetB3 Output
              </span>
              <span
                className="px-2 py-0.5 rounded text-[11px] font-mono font-bold text-slate-950"
                style={{ backgroundColor: stats.predicted.color }}
              >
                {stats.predicted.label}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {stats.probs.map((prob) => (
                <div key={prob.label} className="flex flex-col gap-1 text-[11px] font-mono">
                  <div className="flex justify-between text-slate-200">
                    <span>{prob.label}</span>
                    <span className="tabular-nums">{prob.pct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <motion.div
                      animate={{ width: `${prob.pct}%` }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: prob.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Architecture Flow */}
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-300 pt-1 border-t border-slate-800">
        <span className="text-emerald-300 font-semibold">Pipeline:</span>
        <span>RGN Multispectral Capture</span>
        <span>→</span>
        <span>NDVI Index Extraction</span>
        <span>→</span>
        <span>EfficientNetB3 Classifier</span>
        <span>→</span>
        <span>IoT Field Telemetry</span>
      </div>
    </div>
  );
};

const KpknlDamsLab: React.FC = () => {
  const [division, setDivision] = useState<DivisionId>("all");
  const [loadMode, setLoadMode] = useState<LoadMode>("normal");

  const base = DAMS_DATA[division];
  const multiplier = loadMode === "peak" ? 1.35 : 1;

  const metrics = useMemo(() => {
    const submitted = Math.round(base.submitted * multiplier);
    const inReview = Math.round(base.inReview * (loadMode === "peak" ? 1.55 : 1));
    const verified = Math.round(base.verified * multiplier);
    const archived = Math.round(base.archived * multiplier);
    const completionPct = Math.min(99, Math.round((verified / submitted) * 100));
    const avgHours = (base.avgHours * (loadMode === "peak" ? 1.2 : 1)).toFixed(1);

    const stages = [
      { label: "Submitted", val: submitted, color: "#38BDF8" },
      { label: "Verified", val: verified, color: "#34D399" },
      { label: "Archived", val: archived, color: "#FACC15" },
      { label: "In Review", val: inReview, color: "#FB7185" },
    ];
    const maxVal = Math.max(...stages.map((s) => s.val));

    return { completionPct, avgHours, submitted, inReview, stages, maxVal };
  }, [base, loadMode, multiplier]);

  return (
    <div className="flex flex-col gap-5">
      {/* Division & Load Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(DAMS_DATA) as DivisionId[]).map((divId) => {
            const active = division === divId;
            return (
              <button
                key={divId}
                type="button"
                onClick={() => setDivision(divId)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border-2 transition-colors ${
                  active
                    ? "bg-sky-400 text-slate-950 border-slate-950 shadow-[3px_3px_0px_#0F172A]"
                    : "bg-slate-800 text-slate-200 border-slate-700 hover:border-sky-400"
                }`}
              >
                {DAMS_DATA[divId].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-mono">
          <button
            type="button"
            onClick={() => setLoadMode("normal")}
            className={`px-2.5 py-1 rounded ${
              loadMode === "normal" ? "bg-sky-500 text-slate-950 font-bold" : "text-slate-300"
            }`}
          >
            Normal Week
          </button>
          <button
            type="button"
            onClick={() => setLoadMode("peak")}
            className={`px-2.5 py-1 rounded ${
              loadMode === "peak" ? "bg-amber-400 text-slate-950 font-bold" : "text-slate-300"
            }`}
          >
            Month-End Peak
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900 border-2 border-slate-700">
          <p className="text-[10px] font-mono uppercase text-slate-400">SLA Completion</p>
          <p className="font-editorial text-2xl font-bold text-emerald-300 tabular-nums mt-0.5">
            {metrics.completionPct}%
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border-2 border-slate-700">
          <p className="text-[10px] font-mono uppercase text-slate-400">Avg Turnaround</p>
          <p className="font-editorial text-2xl font-bold text-sky-300 tabular-nums mt-0.5">
            {metrics.avgHours}h
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border-2 border-slate-700">
          <p className="text-[10px] font-mono uppercase text-slate-400">Active Queue</p>
          <p className="font-editorial text-2xl font-bold text-rose-300 tabular-nums mt-0.5">
            {metrics.inReview}
          </p>
        </div>
      </div>

      {/* Workflow Stage Distribution Bars */}
      <div className="p-4 rounded-2xl bg-slate-900 border-2 border-slate-700 flex flex-col gap-3">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-300">
          <span>Daily Activity Pipeline ({base.label})</span>
          <span className="tabular-nums text-sky-300">{metrics.submitted} logs</span>
        </div>

        <div className="flex flex-col gap-2.5">
          {metrics.stages.map((stage) => {
            const widthPct = Math.round((stage.val / metrics.maxVal) * 100);
            return (
              <div key={stage.label} className="flex flex-col gap-1 text-[11px] font-mono">
                <div className="flex justify-between text-slate-200">
                  <span>{stage.label}</span>
                  <span className="tabular-nums">{stage.val} tasks</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <motion.div
                    animate={{ width: `${widthPct}%` }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-300 pt-1 border-t border-slate-800">
        <span className="text-sky-300 font-semibold">Architecture:</span>
        <span>UML &amp; ERD Blueprint</span>
        <span>→</span>
        <span>CodeIgniter 4 + MySQL</span>
        <span>→</span>
        <span>Daily Task Telemetry</span>
      </div>
    </div>
  );
};

export const ProjectLabModal: React.FC<ProjectLabModalProps> = ({ project, onClose }) => {
  const isBrin =
    project.id.toLowerCase().includes("brin") ||
    project.id.toLowerCase().includes("plant") ||
    project.id.toLowerCase().includes("cnn");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} Interactive Simulation Lab`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
    >
      <motion.div
        data-lenis-prevent
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0B1320] text-slate-100 border-2 p-6 sm:p-7 flex flex-col gap-5"
        style={{
          borderColor: isBrin ? "#34D399" : "#38BDF8",
          boxShadow: isBrin ? "8px 8px 0px #34D399" : "8px 8px 0px #38BDF8",
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold text-slate-950"
                style={{ backgroundColor: isBrin ? "#34D399" : "#38BDF8" }}
              >
                {isBrin ? <Sparkles size={12} /> : <Activity size={12} />}
                <span>Interactive Simulation</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                {isBrin ? <Sliders size={12} /> : <Layers size={12} />}
                <span>Illustrative Pipeline Walkthrough</span>
              </span>
            </div>
            <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close interactive lab"
            className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {isBrin ? <BrinNdviLab /> : <KpknlDamsLab />}
      </motion.div>
    </div>
  );
};
