import React, { useState } from "react";
import { motion } from "motion/react";
import { Check, Copy } from "lucide-react";

export type SpreadTone = "light" | "dark";

export interface SpreadTabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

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
    <div className={`flex flex-col gap-4 ${isDark ? "text-slate-50" : "text-slate-900"}`}>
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
