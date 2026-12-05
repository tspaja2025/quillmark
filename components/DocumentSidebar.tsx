"use client";

import { countWords, QuillDocument, SortOrder } from "@/lib/markdown";
import {
  ArrowUpDown,
  Keyboard,
  PanelLeftClose,
  PenTool,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

interface DocumentSidebarProps {
  docs: QuillDocument[];
  activeId: string | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: SortOrder;
  onToggleSort: () => void;
  onSelectDoc: (id: string) => void;
  onNewDoc: () => void;
  onPromptDelete: (id: string) => void;
  onCollapse: () => void;
  onOpenShortcuts: () => void;
}

export function DocumentSidebar({
  docs,
  activeId,
  searchQuery,
  onSearchChange,
  sortBy,
  onToggleSort,
  onSelectDoc,
  onNewDoc,
  onPromptDelete,
  onCollapse,
  onOpenShortcuts,
}: DocumentSidebarProps) {
  const query = searchQuery.trim().toLowerCase();
  const filtered = docs
    .filter((d) =>
      (d.title || "Untitled document").toLowerCase().includes(query),
    )
    .sort((a, b) => {
      if (sortBy === "alpha") {
        return (a.title || "").localeCompare(b.title || "");
      }
      return 0;
    });

  return (
    <aside
      aria-label="Document library"
      className="min-h-screen w-68 shrink-0 bg-light-surface-container-low border-r border-light-outline-variant/60 flex flex-col justify-between"
    >
      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
              <PenTool className="w-4.25 h-4.25" aria-hidden="true" />
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-[15px] leading-tight font-bold text-light-on-surface truncate">
                Quillmark
              </span>
              <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant truncate">
                Markdown Studio
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Collapse document sidebar"
            title="Collapse sidebar"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 shrink-0"
          >
            <PanelLeftClose className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={onNewDoc}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-[14px] leading-5 font-semibold hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 whitespace-nowrap"
        >
          <Plus className="w-4.5 h-4.5" aria-hidden="true" />
          <span>New document</span>
        </button>

        <label className="flex flex-col gap-1">
          <span className="sr-only">Filter documents</span>
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-light-on-surface-variant absolute left-3 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter documents..."
              className="w-full pl-9 pr-3 py-1.5 rounded bg-light-surface-container-lowest text-light-on-surface font-body text-[14px] leading-5.5 border border-light-outline-variant/70 focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-150 placeholder:text-light-on-surface-variant/70"
            />
          </div>
        </label>

        <div className="flex items-center justify-between px-1 pt-1">
          <div className="flex items-center gap-1.5">
            <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant uppercase tracking-wider">
              Document List
            </span>
            <span className="font-mono text-[12px] leading-4.5 font-medium text-light-on-surface-variant bg-light-surface-container px-1.5 py-0.5 rounded-sm tabular-nums">
              {docs.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleSort}
            aria-label="Toggle document sort order"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-[12px] leading-4 font-semibold transition-colors duration-150 whitespace-nowrap"
          >
            <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{sortBy === "recent" ? "Recent" : "A–Z"}</span>
          </button>
        </div>

        <nav aria-label="Saved documents">
          {filtered.length === 0 ? (
            <p className="px-2 py-4 text-[13px] text-light-on-surface-variant">
              No matching documents.
            </p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {filtered.map((doc) => {
                const isActive = doc.id === activeId;
                const words = countWords(doc.content);
                return (
                  <li
                    key={doc.id}
                    className={`group relative flex items-center justify-between gap-2 rounded px-3 py-2.5 transition-colors duration-150 ${
                      isActive
                        ? "bg-light-surface-container text-light-on-surface"
                        : "text-light-on-surface-variant hover:bg-light-surface-container/60 hover:text-light-on-surface"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDoc(doc.id)}
                      className="flex-1 min-w-0 text-left flex flex-col gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
                    >
                      <span
                        className={`font-title text-[15px] leading-5.5 font-bold truncate ${
                          isActive
                            ? "text-light-primary"
                            : "text-light-on-surface"
                        }`}
                      >
                        {doc.title || "Untitled document"}
                      </span>
                      <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant tabular-nums">
                        {doc.updatedAt} · {words}{" "}
                        {words === 1 ? "word" : "words"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPromptDelete(doc.id);
                      }}
                      aria-label={`Delete ${doc.title || "Untitled document"}`}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 inline-flex items-center justify-center w-7 h-7 rounded-full text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error transition-all duration-150 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>
      </div>

      <div className="p-4 border-t border-light-outline-variant/50 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="inline-flex items-center gap-1.5 px-2 py-1 -ml-2 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-[12px] leading-4 font-semibold transition-colors duration-150"
        >
          <Keyboard className="w-4 h-4" aria-hidden="true" />
          <span>Shortcuts</span>
        </button>
        <span className="font-label text-[12px] leading-4 font-semibold text-light-secondary">
          Local storage
        </span>
      </div>
    </aside>
  );
}
