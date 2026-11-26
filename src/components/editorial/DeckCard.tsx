import React, { Suspense, lazy } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { HologramFallback, type HologramSpreadType } from "../3d/HologramFallback";
import type { CardPopPalette } from "./spreadDefinitions";

const LazyHologramStage = lazy(() =>
  import("../3d/HologramStage").then((m) => ({ default: m.HologramStage }))
);

export interface DeckCardConfig {
  id: HologramSpreadType;
  label: string;
  eyebrow: string;
  previewTitle: string;
  previewSubtitle: string;
  accentHex: string;
  secondaryHex: string;
  palette: CardPopPalette;
}

interface DeckCardProps {
  config: DeckCardConfig;
  index: number;
  vIndex: MotionValue<number>;
  introTilt: MotionValue<number>;
  isActive: boolean;
  isIntroPlaying: boolean;
  isHovered3D: boolean;
  onHover3DChange: (hovered: boolean) => void;
  onSelect: (index: number) => void;
  activeProjectId?: string;
  preferredName: string;
  enableWebGL: boolean;
  isCompactViewport: boolean;
}

export const DeckCard: React.FC<DeckCardProps> = ({
  config,
  index,
  vIndex,
  introTilt,
  isActive,
  isIntroPlaying,
  isHovered3D,
  onHover3DChange,
  onSelect,
  activeProjectId,
  preferredName,
  enableWebGL,
  isCompactViewport,
}) => {
  const pFactor = isCompactViewport ? 0.65 : 1.0;

  // Continuous relative distance from the focused card (0 = active, ±1 = adjacent behind)
  const relative = useTransform(vIndex, (v) => index - v);

  // Continuous focus factor: 1 when active in foreground, smoothly drops to 0 for behind cards
  const focus = useTransform(relative, (r) => Math.max(0, 1 - Math.abs(r)));

  // Generous diagonal spacing + clear scale/opacity separation between active and behind POV
  const y = useTransform(() => relative.get() * (290 + introTilt.get() * 65));
  const x = useTransform(() => relative.get() * -56 * pFactor * (1 - introTilt.get() * 0.78));
  const scale = useTransform(() => {
    const f = focus.get();
    const povScale = 0.79 + f * 0.25; // Behind: 0.79 → Active: 1.04
    const cinemaZoom = 1 + introTilt.get() * 0.18;
    return povScale * cinemaZoom;
  });
  const opacity = useTransform(() => {
    const dist = Math.abs(relative.get());
    if (dist > 1.85) return 0;
    if (introTilt.get() > 0.15) {
      // During opening reel, keep adjacent cards crisp as they sweep past
      return dist > 0.85 ? Math.max(0, 0.9 - (dist - 0.85) * 0.85) : 1;
    }
    // Clear dimmed POV for behind cards vs 1.0 for active foreground card
    return 0.52 + focus.get() * 0.48;
  });
  const zIndex = useTransform(relative, (r) => Math.round(40 - Math.abs(r) * 12));

  // Distinct 3D POV angles:
  // - Intro frontal: (2°, 0°, 0°)
  // - Active foreground: flatter & more open toward viewer (11°, 15°, -4°)
  // - Behind recessed queue: sharper angled tuck (21°, 32°, -12°)
  const rotateX = useTransform(() => {
    const normalAngle = (21 - focus.get() * 10) * pFactor;
    return normalAngle + (2 - normalAngle) * introTilt.get();
  });
  const rotateY = useTransform(() => {
    const normalAngle = (32 - focus.get() * 17) * pFactor;
    return normalAngle + (0 - normalAngle) * introTilt.get();
  });
  const rotateZ = useTransform(() => {
    const normalAngle = -12 + focus.get() * 8;
    return normalAngle + (0 - normalAngle) * introTilt.get();
  });
  const transformPerspective = useTransform(
    introTilt,
    [0, 1],
    [isCompactViewport ? 1150 : 1100, 920]
  );

  const showActiveSurface = isActive && !isIntroPlaying;
  const isKpknl =
    config.id === "projects" && activeProjectId?.toLowerCase().includes("kpknl");

  const cardBg = isKpknl ? "#38BDF8" : config.palette.bg;
  const shapePrimary = isKpknl ? "#FACC15" : config.palette.shapePrimary;
  const shapeSecondary = isKpknl ? "#0F172A" : config.palette.shapeSecondary;

  return (
    <motion.div
      onClick={() => onSelect(index)}
      role="button"
      tabIndex={0}
      aria-label={`Jump to ${config.label} spread`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(index);
        }
      }}
      className="absolute w-[540px] lg:w-[600px] xl:w-[680px] 2xl:w-[740px] h-[280px] lg:h-[320px] xl:h-[360px] cursor-pointer overflow-visible select-none focus-visible:outline-none"
      style={{
        x,
        y,
        scale,
        opacity,
        zIndex,
        transformOrigin: "center center",
      }}
    >
      {/* Flat Pop-Art Card Surface */}
      <motion.div
        className="absolute inset-0 rounded-3xl overflow-hidden border-2 transition-[box-shadow,border-color,background-color] duration-300"
        style={{
          transformPerspective,
          rotateX,
          rotateY,
          rotateZ,
          transformOrigin: "center center",
          backgroundColor: cardBg,
          borderColor: config.palette.border,
          boxShadow: showActiveSurface
            ? config.palette.activeShadow
            : config.palette.shadow,
        }}
      >
        {/* Flat Pop-Art Geometric Composition */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 600 320"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <circle
            cx="525"
            cy="68"
            r="96"
            fill={shapePrimary}
            fillOpacity={showActiveSurface ? 0.35 : 0.85}
          />
          <rect
            x="440"
            y="215"
            width="120"
            height="120"
            rx="24"
            fill={shapeSecondary}
            fillOpacity={showActiveSurface ? 0.3 : 0.75}
          />
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3, 4].map((col) => (
              <circle
                key={`${row}-${col}`}
                cx={46 + col * 18}
                cy={124 + row * 18}
                r="3.2"
                fill={config.palette.text}
                fillOpacity="0.16"
              />
            ))
          )}
        </svg>

        {!showActiveSurface ? (
          /* Behind Queue & Opening Preview Card — clearly labeled for 1-click jump */
          <div
            className="relative w-full h-full p-6 flex flex-col justify-between z-10"
            style={{ color: config.palette.text }}
          >
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-widest">
              <span
                className="px-2.5 py-1 rounded-md font-bold"
                style={{
                  backgroundColor: config.palette.badgeBg,
                  color: config.palette.badgeText,
                }}
              >
                0{index + 1} · {config.label}
              </span>
              {isIntroPlaying ? (
                <span
                  className="px-2 py-0.5 rounded font-bold border-2"
                  style={{
                    borderColor: config.palette.text,
                    color: config.palette.text,
                  }}
                >
                  REEL
                </span>
              ) : (
                <span className="text-[10px] font-bold opacity-85">
                  CLICK TO FOCUS ↗
                </span>
              )}
            </div>

            <div className="space-y-1 max-w-[78%]">
              <p className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
                {config.previewTitle}
              </p>
              <p
                className="font-mono text-xs font-medium truncate"
                style={{ color: config.palette.mutedText }}
              >
                {config.previewSubtitle}
              </p>
            </div>
          </div>
        ) : (
          /* Active Foreground Card Surface */
          <div
            className="relative w-full h-full p-5 sm:p-6 flex flex-col justify-between z-10"
            style={{ color: config.palette.text }}
          >
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider">
              <span
                className="px-3 py-1 rounded-md font-bold inline-flex items-center gap-2"
                style={{
                  backgroundColor: config.palette.badgeBg,
                  color: config.palette.badgeText,
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                <span>ACTIVE // 0{index + 1} {config.label.toUpperCase()}</span>
              </span>
              <span
                className="px-2.5 py-0.5 rounded-full font-semibold border-2"
                style={{
                  borderColor: config.palette.text,
                  color: config.palette.text,
                }}
              >
                {config.id === "cover" ? "Portrait" : "Interactive 3D"}
              </span>
            </div>

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div
                className="w-[240px] lg:w-[280px] h-[92px] lg:h-[108px] rounded-full border-2 border-dashed flex items-center justify-center"
                style={{ borderColor: config.palette.text, opacity: 0.35 }}
              >
                <div
                  className="w-[160px] lg:w-[190px] h-[56px] lg:h-[64px] rounded-full border-2"
                  style={{ borderColor: config.palette.text }}
                />
              </div>
            </div>

            <div
              className="flex items-center justify-between text-[11px] font-mono font-medium"
              style={{ color: config.palette.mutedText }}
            >
              <span>{config.eyebrow}</span>
              <span style={{ color: config.palette.text }} className="font-bold">
                {config.id === "cover" ? "Scroll or press ↓" : "Drag model · ↓ next"}
              </span>
            </div>
          </div>
        )}
      </motion.div>

      {/* Upright pop-out showcase with smooth scale/fade entrance */}
      {showActiveSurface && (
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 flex items-center justify-center pointer-events-auto z-30 overflow-visible"
          style={{
            transform: "translateZ(85px)",
            transformStyle: "preserve-3d",
          }}
        >
          {config.id === "cover" ? (
            <img
              src="./me.png"
              alt={`${preferredName} portrait`}
              decoding="async"
              className="h-[360px] lg:h-[420px] xl:h-[460px] w-auto max-w-none object-contain pointer-events-auto select-none mt-[-90px] lg:mt-[-130px] xl:mt-[-150px]"
              style={{
                transformOrigin: "bottom center",
                filter: "drop-shadow(0 20px 24px rgba(15, 23, 42, 0.38))",
              }}
            />
          ) : enableWebGL ? (
            <div
              onMouseEnter={() => onHover3DChange(true)}
              onMouseLeave={() => onHover3DChange(false)}
              className="w-full flex items-center justify-center scale-[1.08] lg:scale-[1.18]"
            >
              <Suspense
                fallback={
                  <HologramFallback
                    spread={config.id}
                    projectId={activeProjectId}
                    label={config.previewTitle}
                  />
                }
              >
                <LazyHologramStage
                  spread={config.id}
                  projectId={activeProjectId}
                  isHovered={isHovered3D}
                />
              </Suspense>
            </div>
          ) : (
            <HologramFallback
              spread={config.id}
              projectId={activeProjectId}
              label={config.previewTitle}
            />
          )}
        </motion.div>
      )}
    </motion.div>
  );
};
