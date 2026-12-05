"use client";

import { countWords, DocumentVersion } from "@/lib/markdown";
import { History, X } from "lucide-react";

interface HistorySidebarProps {
  versions: DocumentVersion[];
  onRestore: (version: DocumentVersion) => void;
  onClose: () => void;
}

export function HistorySidebar({
  versions,
  onRestore,
  onClose,
}: HistorySidebarProps) {
  return (
    <aside
      aria-label="Version history"
      className="min-h-screen w-70 shrink-0 bg-light-surface-container-low border-l border-light-outline-variant/60 flex flex-col justify-between"
    >
      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History
              className="w-4.5 h-4.5 text-light-primary"
              aria-hidden="true"
            />
            <h2 className="font-title text-[15px] leading-5.5 font-bold text-light-on-surface">
              Version history
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close version history"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors duration-150"
          >
            <X className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>

        <p className="font-body text-[14px] leading-5.5 text-light-on-surface-variant">
          Saved snapshots of the current document. Select a version to restore
          it.
        </p>

        <ul className="flex flex-col gap-2">
          {versions.map((ver, idx) => {
            const isCurrent = idx === 0;
            const words = countWords(ver.content);
            return (
              <li
                key={ver.id}
                className="p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant/50 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-[15px] leading-5.5 font-bold text-light-on-surface truncate">
                    {ver.label}
                  </span>
                  {isCurrent && (
                    <span className="font-label text-[12px] leading-4 font-semibold text-light-secondary shrink-0">
                      Latest
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant tabular-nums">
                    {ver.timestamp} · {words} {words === 1 ? "word" : "words"}
                  </span>
                  {!isCurrent && (
                    <button
                      type="button"
                      onClick={() => onRestore(ver)}
                      className="px-2.5 py-1 rounded-sm bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high font-label text-[12px] leading-4 font-semibold transition-colors duration-150"
                    >
                      Restore
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="p-4 border-t border-light-outline-variant/50">
        <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
          Snapshots are created on each save
        </span>
      </div>
    </aside>
  );
}
