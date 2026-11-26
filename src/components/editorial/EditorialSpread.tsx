import React, { useId, useState } from "react";
import { motion } from "motion/react";
import { Check, Copy } from "lucide-react";

export type SpreadTone = "light" | "dark";

interface EditorialSpreadProps {
  spreadKey: string;
  badge: string;
  meta?: string;
  tone?: SpreadTone;
  badgeClass?: string;
  skipAnimation?: boolean;
  children: React.ReactNode;
}

export const EditorialSpread: React.FC<EditorialSpreadProps> = ({
  spreadKey,
  badge,
  meta,
  tone = "light",
  badgeClass,
  skipAnimation = false,
  children,
}) => {
  const isDark = tone === "dark";

  const defaultBadgeClass = isDark
    ? "bg-white/10 text-white border-white/20"
    : "bg-blue-600/10 text-blue-700 border-blue-600/25";

  const content = (
    <div className={`space-y-4 ${isDark ? "text-slate-50" : "text-slate-900"}`}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className={`px-2.5 py-1 rounded-md text-[11px] font-mono uppercase tracking-wider font-semibold border whitespace-nowrap ${
            badgeClass || defaultBadgeClass
          }`}
        >
          {badge}
        </span>
        {meta && (
          <span
            className={`text-xs font-mono font-medium ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            {meta}
          </span>
        )}
      </div>
      {children}
    </div>
  );

  if (skipAnimation) {
    return <article className="w-full">{content}</article>;
  }

  return (
    <motion.article
      key={spreadKey}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      className="w-full"
    >
      {content}
    </motion.article>
  );
};

export interface SpreadTabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface SpreadTabsProps {
  items: SpreadTabItem[];
  activeIndex: number;
  onChange: (index: number) => void;
  tone?: SpreadTone;
  activeBgClass?: string;
  ariaLabel: string;
}

export const SpreadTabs: React.FC<SpreadTabsProps> = ({
  items,
  activeIndex,
  onChange,
  tone = "light",
  activeBgClass = "bg-blue-600",
  ariaLabel,
}) => {
  const groupId = useId();
  const isDark = tone === "dark";

  if (items.length <= 1) return null;

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="pt-2 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
    >
      {items.map((item, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(idx)}
            className={`relative px-3 py-1.5 rounded-full text-[11px] font-mono transition-colors whitespace-nowrap inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isActive
                ? "text-white font-semibold"
                : isDark
                ? "text-slate-200 hover:text-white bg-white/10 border border-white/15"
                : "text-slate-700 hover:text-slate-950 bg-white border border-slate-200 shadow-sm"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={`spread-tab-pill-${groupId}`}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className={`absolute inset-0 rounded-full shadow-sm -z-0 ${activeBgClass}`}
                aria-hidden="true"
              />
            )}
            {item.icon && <span className="relative z-10">{item.icon}</span>}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};

interface CopyActionButtonProps {
  value: string;
  label: string;
  tone?: SpreadTone;
}

export const CopyActionButton: React.FC<CopyActionButtonProps> = ({
  value,
  label,
  tone = "light",
}) => {
  const [copied, setCopied] = useState(false);
  const isDark = tone === "dark";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${value}`;
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
        copied
          ? "bg-emerald-600 text-white border-emerald-600"
          : isDark
          ? "border-white/20 bg-white/10 text-white hover:bg-white hover:text-slate-950"
          : "border-slate-300 bg-white text-slate-800 hover:bg-slate-900 hover:text-white hover:border-slate-900"
      }`}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      <span>{copied ? "Copied to clipboard!" : label}</span>
    </button>
  );
};
