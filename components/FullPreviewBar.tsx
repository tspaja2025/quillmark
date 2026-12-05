"use client";

import { ExportAction } from "@/lib/markdown";
import {
  AlignLeft,
  ChevronDown,
  Code,
  FileCode2,
  FileText,
  Minimize2,
  Share,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface FullPreviewBarProps {
  title: string;
  saveFeedback: string | null;
  onExport: (action: ExportAction) => void;
  onExit: () => void;
}

export function FullPreviewBar({
  title,
  saveFeedback,
  onExport,
  onExit,
}: FullPreviewBarProps) {
  const [exportOpen, setExportOpen] = useState(false);
  const exportWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        exportWrapperRef.current &&
        !exportWrapperRef.current.contains(e.target as Node)
      ) {
        setExportOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="sticky top-0 z-30 bg-light-surface-container-low/95 backdrop-blur-xs border-b border-light-outline-variant/60 px-6 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <span className="inline-flex items-center gap-1.5 font-label text-[12px] leading-4 font-semibold text-light-secondary shrink-0">
          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Full-page preview</span>
        </span>
        <span className="text-light-outline-variant" aria-hidden="true">
          ·
        </span>
        <span className="font-title text-[15px] leading-5.5 font-bold text-light-on-surface truncate">
          {title || "Untitled document"}
        </span>
        {saveFeedback && (
          <>
            <span className="text-light-outline-variant" aria-hidden="true">
              ·
            </span>
            <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant shrink-0">
              {saveFeedback}
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div ref={exportWrapperRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={exportOpen}
            onClick={() => setExportOpen((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded bg-light-surface-container text-light-on-surface border border-light-outline-variant/70 font-label text-[14px] leading-5 font-semibold hover:bg-light-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary transition-colors duration-150 whitespace-nowrap"
          >
            <Share className="w-4 h-4" aria-hidden="true" />
            <span>Export</span>
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          </button>

          {exportOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-lg p-1.5 z-40"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onExport("markdown");
                  setExportOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded text-left text-light-on-surface hover:bg-light-surface-container transition-colors duration-150"
              >
                <FileCode2
                  className="w-4.5 h-4.5 text-light-primary shrink-0"
                  aria-hidden="true"
                />
                <div className="flex flex-col">
                  <span className="font-label text-[14px] leading-5 font-semibold text-light-on-surface">
                    Copy Markdown
                  </span>
                  <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                    Raw .md source
                  </span>
                </div>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onExport("html");
                  setExportOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded text-left text-light-on-surface hover:bg-light-surface-container transition-colors duration-150"
              >
                <Code
                  className="w-4.5 h-4.5 text-light-secondary shrink-0"
                  aria-hidden="true"
                />
                <div className="flex flex-col">
                  <span className="font-label text-[14px] leading-5 font-semibold text-light-on-surface">
                    Copy HTML
                  </span>
                  <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                    Formatted markup
                  </span>
                </div>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onExport("text");
                  setExportOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded text-left text-light-on-surface hover:bg-light-surface-container transition-colors duration-150"
              >
                <AlignLeft
                  className="w-4.5 h-4.5 text-light-on-surface-variant shrink-0"
                  aria-hidden="true"
                />
                <div className="flex flex-col">
                  <span className="font-label text-[14px] leading-5 font-semibold text-light-on-surface">
                    Copy plain text
                  </span>
                  <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                    Unformatted prose
                  </span>
                </div>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded bg-light-surface-container text-light-on-surface border border-light-outline-variant/70 font-label text-[14px] leading-5 font-semibold hover:bg-light-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 whitespace-nowrap"
        >
          <Minimize2 className="w-4 h-4" aria-hidden="true" />
          <span>Exit preview</span>
        </button>
      </div>
    </div>
  );
}
