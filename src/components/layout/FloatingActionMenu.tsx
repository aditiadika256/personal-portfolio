import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Database, Download, Mail, Plus } from "lucide-react";

interface FloatingActionMenuProps {
  onOpenAdmin?: () => void;
  onJumpToContact?: () => void;
  pdfUrl?: string;
}

export const FloatingActionMenu: React.FC<FloatingActionMenuProps> = ({
  onOpenAdmin,
  onJumpToContact,
  pdfUrl,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 sm:bottom-6 left-4 sm:left-6 z-50 flex flex-col items-start"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-2.5 mb-3"
          >
            {pdfUrl ? (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-slate-900 text-white shadow-lg hover:bg-blue-600 transition-colors text-xs font-mono whitespace-nowrap"
              >
                <Download size={14} />
                <span>Download ATS CV</span>
              </a>
            ) : (
              onJumpToContact && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onJumpToContact();
                  }}
                  className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-slate-900 text-white shadow-lg hover:bg-blue-600 transition-colors text-xs font-mono whitespace-nowrap"
                >
                  <Mail size={14} />
                  <span>Contact Me</span>
                </button>
              )
            )}

            {onOpenAdmin && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenAdmin();
                }}
                className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 text-slate-800 shadow-lg hover:bg-slate-100 transition-colors text-xs font-mono whitespace-nowrap"
              >
                <Database size={14} />
                <span>Sync &amp; Database</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close quick actions" : "Open quick actions"}
        style={{ backgroundColor: "var(--spread-accent, #2563EB)" }}
        className="w-11 h-11 rounded-full text-white shadow-xl flex items-center justify-center transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500"
      >
        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ type: "spring", stiffness: 360, damping: 26 }}
          className="flex items-center justify-center"
        >
          <Plus size={20} />
        </motion.span>
      </button>
    </div>
  );
};
