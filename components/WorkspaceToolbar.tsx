"use client";

import { ExportAction, ViewMode } from "@/lib/markdown";
import {
  AlignLeft,
  ChevronDown,
  Code,
  Columns2,
  FileCode2,
  FileEdit,
  FileText,
  History,
  Maximize2,
  PanelLeftOpen,
  Save,
  Share,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface WorkspaceToolbarProps {
  hasActiveDoc: boolean;
  sidebarCollapsed: boolean;
  onExpandSidebar: () => void;
  title: string;
  onTitleChange: (next: string) => void;
  saveStatus: string;
  wordCount: number;
  viewMode: ViewMode;
  onChangeMode: (mode: ViewMode) => void;
  onEnterFullPreview: () => void;
  onSave: () => void;
  onExport: (action: ExportAction) => void;
  historyOpen: boolean;
  onToggleHistory: () => void;
  onOpenSettings: () => void;
  onPromptDeleteActive: () => void;
}

export function WorkspaceToolbar({
  hasActiveDoc,
  sidebarCollapsed,
  onExpandSidebar,
  title,
  onTitleChange,
  saveStatus,
  wordCount,
  viewMode,
  onChangeMode,
  onEnterFullPreview,
  onSave,
  onExport,
  historyOpen,
  onToggleHistory,
  onOpenSettings,
  onPromptDeleteActive,
}: WorkspaceToolbarProps) {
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

  const modes: { id: ViewMode; label: string; icon: React.ReactNode }[] = [
    {
      id: "edit",
      label: "Edit",
      icon: <FileEdit className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: "split",
      label: "Split",
      icon: <Columns2 className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: "preview",
      label: "Preview",
      icon: <FileText className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  return (
    <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-xs border-b border-light-outline-variant/60 px-6 py-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {sidebarCollapsed && (
          <button
            type="button"
            onClick={onExpandSidebar}
            aria-label="Open document sidebar"
            title="Open sidebar"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 shrink-0"
          >
            <PanelLeftOpen className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        )}

        <div className="flex flex-col min-w-0 flex-1">
          <label htmlFor="doc-title-input" className="sr-only">
            Document title
          </label>
          <input
            id="doc-title-input"
            type="text"
            value={title}
            disabled={!hasActiveDoc}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Untitled document"
            className="w-full px-2 py-1 -ml-2 rounded bg-transparent font-headline text-[22px] leading-7 font-semibold text-light-on-surface border border-transparent hover:bg-light-surface-container-low focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-150 disabled:opacity-50"
          />
          <div className="flex items-center gap-2">
            <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant tabular-nums">
              {saveStatus}
            </span>
            <span className="text-light-outline-variant" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-[12px] leading-4.5 font-medium text-light-on-surface-variant tabular-nums">
              {wordCount} {wordCount === 1 ? "word" : "words"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        <div
          role="tablist"
          aria-label="Editor view modes"
          className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container"
        >
          {modes.map((m) => {
            const active = viewMode === m.id;
            return (
              <button
                key={m.id}
                role="tab"
                type="button"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => onChangeMode(m.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-[14px] leading-5 font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-light-surface-container-lowest text-light-primary shadow-2xs"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={!hasActiveDoc}
          onClick={onEnterFullPreview}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded bg-light-surface-container text-light-on-surface font-label text-[14px] leading-5 font-semibold hover:bg-light-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <Maximize2 className="w-4 h-4" aria-hidden="true" />
          <span>Full preview</span>
        </button>

        <button
          type="button"
          disabled={!hasActiveDoc}
          onClick={onSave}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-[14px] leading-5 font-semibold hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>Save</span>
        </button>

        <div ref={exportWrapperRef} className="relative">
          <button
            type="button"
            disabled={!hasActiveDoc}
            aria-haspopup="menu"
            aria-expanded={exportOpen}
            onClick={() => setExportOpen((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-surface-container text-light-on-surface font-label text-[14px] leading-5 font-semibold hover:bg-light-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-50"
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
          disabled={!hasActiveDoc}
          aria-label="Toggle version history"
          aria-expanded={historyOpen}
          title="Version history"
          onClick={onToggleHistory}
          className={`inline-flex items-center justify-center w-9 h-9 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 disabled:opacity-50 ${
            historyOpen
              ? "bg-light-surface-container text-light-primary"
              : "text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface"
          }`}
        >
          <History className="w-4.5 h-4.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          disabled={!hasActiveDoc}
          aria-label="Document settings"
          title="Document settings"
          onClick={onOpenSettings}
          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 disabled:opacity-50"
        >
          <SlidersHorizontal className="w-4.5 h-4.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          disabled={!hasActiveDoc}
          aria-label="Delete current document"
          title="Delete document"
          onClick={onPromptDeleteActive}
          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error transition-colors duration-150 disabled:opacity-50"
        >
          <Trash2 className="w-4.5 h-4.5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
