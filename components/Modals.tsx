"use client";

import {
  countWords,
  estimateReadTime,
  PreviewMeasure,
  toSlug,
} from "@/lib/markdown";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

interface DeleteConfirmModalProps {
  open: boolean;
  docTitle: string;
  onCancel: () => void;
  onConfirm: () => void;
}

interface DocumentSettingsModalProps {
  open: boolean;
  title: string;
  content: string;
  previewMeasure: PreviewMeasure;
  autoSave: boolean;
  onClose: () => void;
  onApply: (settings: {
    title: string;
    previewMeasure: PreviewMeasure;
    autoSave: boolean;
  }) => void;
}

interface DocumentSettingsFormProps {
  title: string;
  content: string;
  previewMeasure: PreviewMeasure;
  autoSave: boolean;
  onClose: () => void;
  onApply: (settings: {
    title: string;
    previewMeasure: PreviewMeasure;
    autoSave: boolean;
  }) => void;
}

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

export function DeleteConfirmModal({
  open,
  docTitle,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          aria-describedby="delete-modal-body"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onCancel}
            className="fixed inset-0 bg-light-on-surface/35 backdrop-blur-[1px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 rounded-md bg-light-surface-container-lowest text-light-on-surface p-6 max-w-md w-full shadow-lg border border-light-outline-variant"
          >
            <header className="mb-3">
              <h2
                id="delete-modal-title"
                className="font-title text-4.5 leading-6 font-bold text-light-on-surface"
              >
                Delete document?
              </h2>
            </header>

            <div id="delete-modal-body" className="mb-6">
              <p className="font-body text-[14px] leading-5.5 text-light-on-surface-variant">
                Delete &ldquo;{docTitle || "Untitled document"}&rdquo;? This
                action cannot be undone.
              </p>
            </div>

            <footer className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 rounded bg-light-surface-container text-light-on-surface font-label text-[14px] leading-5 font-semibold hover:bg-light-surface-container-high transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="px-4 py-2 rounded bg-light-error text-light-on-error font-label text-[14px] leading-5 font-semibold hover:opacity-90 transition-opacity duration-150"
              >
                Delete
              </button>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function DocumentSettingsForm({
  title,
  content,
  previewMeasure,
  autoSave,
  onClose,
  onApply,
}: DocumentSettingsFormProps) {
  const [draftTitle, setDraftTitle] = useState(title || "Untitled document");
  const [draftMeasure, setDraftMeasure] =
    useState<PreviewMeasure>(previewMeasure);
  const [draftAutoSave, setDraftAutoSave] = useState(autoSave);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const words = countWords(content);
  const chars = content.length;
  const readMins = estimateReadTime(words);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-settings-title"
      aria-describedby="modal-settings-desc"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={onClose}
        className="fixed inset-0 bg-light-on-surface/35 backdrop-blur-[1px]"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 4 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 rounded-md bg-light-surface-container-lowest text-light-on-surface p-6 max-w-md w-full shadow-lg border border-light-outline-variant"
      >
        <header className="flex items-start justify-between gap-4 mb-5">
          <div className="flex flex-col gap-1">
            <h2
              id="modal-settings-title"
              className="font-title text-4.5 leading-6 font-bold text-light-on-surface"
            >
              Document settings
            </h2>
            <p
              id="modal-settings-desc"
              className="font-body text-[14px] leading-5.5 text-light-on-surface-variant"
            >
              Configure document metadata, saving, and preview layout.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close document settings"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-150"
          >
            <X className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex flex-col gap-5 mb-6">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
              Document name
            </span>
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="Untitled document"
              className="w-full px-3 py-2 rounded bg-light-surface-container-lowest text-light-on-surface font-body text-[14px] leading-5.5 border border-light-outline-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-150"
            />
            <span className="font-mono text-[12px] leading-4.5 font-medium text-light-on-surface-variant">
              {toSlug(draftTitle)}
            </span>
          </label>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
              Preview reading width
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDraftMeasure("prose")}
                className={`px-3 py-2 rounded border font-label text-[14px] leading-5 font-semibold transition-colors duration-150 ${
                  draftMeasure === "prose"
                    ? "border-light-primary bg-light-surface-container text-light-primary"
                    : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low"
                }`}
              >
                Editorial (65ch)
              </button>
              <button
                type="button"
                onClick={() => setDraftMeasure("wide")}
                className={`px-3 py-2 rounded border font-label text-[14px] leading-5 font-semibold transition-colors duration-150 ${
                  draftMeasure === "wide"
                    ? "border-light-primary bg-light-surface-container text-light-primary"
                    : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low"
                }`}
              >
                Wide (80ch)
              </button>
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 p-3 rounded bg-light-surface-container-low cursor-pointer">
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-[15px] leading-5.5 font-bold text-light-on-surface">
                Auto-save drafts
              </span>
              <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                Save changes automatically as you type
              </span>
            </div>
            <input
              type="checkbox"
              checked={draftAutoSave}
              onChange={(e) => setDraftAutoSave(e.target.checked)}
              className="w-4 h-4 rounded-sm accent-light-primary border-light-outline-variant"
            />
          </label>

          <div className="grid grid-cols-3 gap-2 p-3 rounded bg-light-surface-container-low text-center">
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-[15px] leading-5.5 font-bold text-light-on-surface tabular-nums">
                {words}
              </span>
              <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                Words
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-[15px] leading-5.5 font-bold text-light-on-surface tabular-nums">
                {chars}
              </span>
              <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                Characters
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-[15px] leading-5.5 font-bold text-light-on-surface tabular-nums">
                {readMins}m
              </span>
              <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                Read time
              </span>
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-light-surface-container text-light-on-surface font-label text-[14px] leading-5 font-semibold hover:bg-light-surface-container-high transition-colors duration-150"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() =>
              onApply({
                title: draftTitle.trim() || "Untitled document",
                previewMeasure: draftMeasure,
                autoSave: draftAutoSave,
              })
            }
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-[14px] leading-5 font-semibold hover:bg-light-primary-container transition-colors duration-150"
          >
            Apply settings
          </button>
        </footer>
      </motion.div>
    </div>
  );
}

export function DocumentSettingsModal({
  open,
  title,
  content,
  previewMeasure,
  autoSave,
  onClose,
  onApply,
}: DocumentSettingsModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <DocumentSettingsForm
          title={title}
          content={content}
          previewMeasure={previewMeasure}
          autoSave={autoSave}
          onClose={onClose}
          onApply={onApply}
        />
      )}
    </AnimatePresence>
  );
}

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const docShortcuts = [
    { label: "Save document", keys: "Cmd + S" },
    { label: "Toggle full-page preview", keys: "Cmd + Shift + P" },
    { label: "Exit full-page preview", keys: "Esc" },
  ];

  const formatShortcuts = [
    { label: "Bold text", keys: "Cmd + B" },
    { label: "Italic text", keys: "Cmd + I" },
    { label: "Insert link", keys: "Cmd + K" },
    { label: "Open shortcuts guide", keys: "Cmd + /" },
  ];

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-shortcuts-title"
          aria-describedby="modal-shortcuts-desc"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-light-on-surface/35 backdrop-blur-[1px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 rounded-md bg-light-surface-container-lowest text-light-on-surface p-6 max-w-lg w-full shadow-lg border border-light-outline-variant"
          >
            <header className="flex items-start justify-between gap-4 mb-5">
              <div className="flex flex-col gap-1">
                <h2
                  id="modal-shortcuts-title"
                  className="font-title text-4.5 leading-6 font-bold text-light-on-surface"
                >
                  Keyboard shortcuts
                </h2>
                <p
                  id="modal-shortcuts-desc"
                  className="font-body text-[14px] leading-5.5 text-light-on-surface-variant"
                >
                  Quick keys for managing documents, formatting Markdown, and
                  switching views.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close keyboard shortcuts"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-150"
              >
                <X className="w-4.5 h-4.5" aria-hidden="true" />
              </button>
            </header>

            <div className="flex flex-col gap-4 mb-6">
              <div className="flex flex-col gap-2">
                <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant uppercase tracking-wider">
                  Documents &amp; View
                </span>
                <div className="flex flex-col gap-1.5">
                  {docShortcuts.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between py-1.5 px-3 rounded bg-light-surface-container-low"
                    >
                      <span className="font-body text-[14px] leading-5.5 text-light-on-surface">
                        {item.label}
                      </span>
                      <kbd className="px-2 py-0.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[12px] leading-4.5 font-medium text-light-on-surface">
                        {item.keys}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant uppercase tracking-wider">
                  Markdown Formatting
                </span>
                <div className="flex flex-col gap-1.5">
                  {formatShortcuts.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between py-1.5 px-3 rounded bg-light-surface-container-low"
                    >
                      <span className="font-body text-[14px] leading-5.5 text-light-on-surface">
                        {item.label}
                      </span>
                      <kbd className="px-2 py-0.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[12px] leading-4.5 font-medium text-light-on-surface">
                        {item.keys}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <footer className="flex items-center justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-[14px] leading-5 font-semibold hover:bg-light-primary-container transition-colors duration-150"
              >
                Done
              </button>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
