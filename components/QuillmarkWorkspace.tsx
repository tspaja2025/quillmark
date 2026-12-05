"use client";

import {
  countWords,
  DEFAULT_DOCS,
  DocumentVersion,
  ExportAction,
  MarkdownSnippetType,
  PreviewMeasure,
  QuillDocument,
  renderMarkdown,
  renderPlainText,
  SortOrder,
  STORAGE_KEY,
  VERSIONS_STORAGE_KEY,
  ViewMode,
} from "@/lib/markdown";
import { FileText, Plus } from "lucide-react";
import { MotionConfig } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DocumentSidebar } from "@/components/DocumentSidebar";
import { WorkspaceToolbar } from "@/components/WorkspaceToolbar";
import { FullPreviewBar } from "@/components/FullPreviewBar";
import { EditorPane } from "@/components/EditorPane";
import { PreviewPane } from "@/components/PreviewPane";
import { HistorySidebar } from "@/components/HistorySidebar";
import {
  DeleteConfirmModal,
  DocumentSettingsModal,
  ShortcutsModal,
} from "@/components/Modals";

function buildInitialVersions(doc: QuillDocument): DocumentVersion[] {
  return [
    {
      id: `v-current-${doc.id}`,
      label: "Current saved version",
      timestamp: doc.updatedAt || "Today",
      content: doc.content,
    },
    {
      id: `v-prev-${doc.id}`,
      label: "Earlier draft",
      timestamp: "Earlier",
      content: `# ${doc.title || "Untitled"}\n\nInitial working notes and structure.\n`,
    },
  ];
}

export function QuillmarkWorkspace() {
  const [docs, setDocs] = useState<QuillDocument[]>(DEFAULT_DOCS);
  const [activeId, setActiveId] = useState<string | null>(
    DEFAULT_DOCS[0]?.id ?? null,
  );
  const [draftTitle, setDraftTitle] = useState(DEFAULT_DOCS[0]?.title ?? "");
  const [draftContent, setDraftContent] = useState(
    DEFAULT_DOCS[0]?.content ?? "",
  );
  const [versionsByDoc, setVersionsByDoc] = useState<
    Record<string, DocumentVersion[]>
  >(() => {
    const initial: Record<string, DocumentVersion[]> = {};
    DEFAULT_DOCS.forEach((d) => {
      initial[d.id] = buildInitialVersions(d);
    });
    return initial;
  });

  const [hasHydrated, setHasHydrated] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [isFullPage, setIsFullPage] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOrder>("recent");
  const [isDirty, setIsDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Saved");
  const [fullPreviewFeedback, setFullPreviewFeedback] = useState<string | null>(
    null,
  );
  const [autoSave, setAutoSave] = useState(false);
  const [previewMeasure, setPreviewMeasure] = useState<PreviewMeasure>("prose");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      try {
        const rawDocs = window.localStorage.getItem(STORAGE_KEY);
        if (rawDocs !== null) {
          const parsed = JSON.parse(rawDocs);
          if (Array.isArray(parsed)) {
            setDocs(parsed);
            const first = parsed[0] ?? null;
            setActiveId(first ? first.id : null);
            setDraftTitle(first ? first.title : "");
            setDraftContent(first ? first.content : "");
            setSaveStatus(first ? "Saved" : "No ducment selected");
          }
        }

        const rawVersions = window.localStorage.getItem(VERSIONS_STORAGE_KEY);
        if (rawVersions !== null) {
          const parsedV = JSON.parse(rawVersions);
          if (parsedV && typeof parsedV === "object") {
            setVersionsByDoc(parsedV);
          }
        }
      } catch {
      } finally {
        setHasHydrated(true);
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  const persistDocs = useCallback((nextDocs: QuillDocument[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDocs));
    } catch {}
  }, []);

  const persistVersions = useCallback(
    (nextVersions: Record<string, DocumentVersion[]>) => {
      try {
        window.localStorage.setItem(
          VERSIONS_STORAGE_KEY,
          JSON.stringify(nextVersions),
        );
      } catch {}
    },
    [],
  );

  const activeDoc = useMemo(
    () => docs.find((d) => d.id === activeId) ?? null,
    [docs, activeId],
  );

  const activeVersions = useMemo(() => {
    if (!activeDoc) return [];
    return versionsByDoc[activeDoc.id] ?? buildInitialVersions(activeDoc);
  }, [activeDoc, versionsByDoc]);

  const wordCount = useMemo(() => countWords(draftContent), [draftContent]);

  const saveDocument = useCallback(
    (overrideTitle?: string, overrideContent?: string, silent = false) => {
      if (!activeId) return;
      const cleanTitle =
        (overrideTitle !== undefined ? overrideTitle : draftTitle).trim() ||
        "Untitled document";
      const nextContent =
        overrideContent !== undefined ? overrideContent : draftContent;

      const nextDocs = docs.map((d) =>
        d.id === activeId
          ? {
              ...d,
              title: cleanTitle,
              content: nextContent,
              updatedAt: "Just now",
            }
          : d,
      );

      setDocs(nextDocs);
      setDraftTitle(cleanTitle);
      persistDocs(nextDocs);

      setVersionsByDoc((prev) => {
        const targetDoc = nextDocs.find((d) => d.id === activeId);
        const existing =
          prev[activeId] ?? (targetDoc ? buildInitialVersions(targetDoc) : []);
        if (existing[0] && existing[0].content === nextContent) {
          return prev;
        }
        const timestamp = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        const nextList: DocumentVersion[] = [
          {
            id: `v-${Date.now()}`,
            label: silent ? "Auto-saved snapshot" : "Manual save",
            timestamp,
            content: nextContent,
          },
          ...existing,
        ];
        const updatedMap = { ...prev, [activeId]: nextList };
        persistVersions(updatedMap);
        return updatedMap;
      });

      setIsDirty(false);
      setSaveStatus(silent ? "Saved - Just now" : "Saved just now");
    },
    [activeId, docs, draftContent, draftTitle, persistDocs, persistVersions],
  );

  const handleSelectDoc = useCallback(
    (id: string) => {
      if (id === activeId) return;
      if (isDirty) {
        saveDocument(undefined, undefined, true);
      }
      const target = docs.find((d) => d.id === id);
      if (!target) return;
      setActiveId(target.id);
      setDraftTitle(target.title);
      setDraftContent(target.content);
      setIsDirty(false);
      setSaveStatus("Saved");
    },
    [activeId, docs, isDirty, saveDocument],
  );

  const handleCreateNewDoc = useCallback(() => {
    if (isDirty) {
      saveDocument(undefined, undefined, true);
    }
    const newDoc: QuillDocument = {
      id: `doc-${Date.now()}`,
      title: "Untitled Document",
      updatedAt: "Just now",
      content:
        "# Untitled Document\n\nStart writing your Markdown draft here.\n",
    };
    const nextDocs = [newDoc, ...docs];
    setDocs(nextDocs);
    persistDocs(nextDocs);

    setVersionsByDoc((prev) => {
      const updated = { ...prev, [newDoc.id]: buildInitialVersions(newDoc) };
      persistVersions(updated);
      return updated;
    });

    setActiveId(newDoc.id);
    setDraftTitle(newDoc.title);
    setDraftContent(newDoc.content);
    setIsDirty(false);
    setSaveStatus("Saved");

    if (isFullPage) setIsFullPage(false);
    if (viewMode === "preview") setViewMode("split");

    requestAnimationFrame(() => {
      const input = document.getElementById(
        "doc-title-input",
      ) as HTMLInputElement | null;
      if (input) {
        input.focus();
        input.select();
      }
    });
  }, [
    docs,
    isDirty,
    isFullPage,
    persistDocs,
    persistVersions,
    saveDocument,
    viewMode,
  ]);

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDeleteId) return;
    const remaining = docs.filter((d) => d.id !== pendingDeleteId);
    setDocs(remaining);
    persistDocs(remaining);

    if (activeId === pendingDeleteId) {
      const next = remaining[0] ?? null;
      setActiveId(next ? next.id : null);
      setDraftTitle(next ? next.title : "");
      setDraftContent(next ? next.content : "");
      setIsDirty(false);
      setSaveStatus(next ? "Saved" : "No document selected");
    }

    if (remaining.length === 0 && isFullPage) {
      setIsFullPage(false);
    }
    setPendingDeleteId(null);
  }, [activeId, docs, isFullPage, pendingDeleteId, persistDocs]);

  const handleTitleChange = useCallback(
    (nextTitle: string) => {
      setDraftTitle(nextTitle);
      setIsDirty(true);
      setSaveStatus("Unsaved changes");
      if (autoSave) {
        saveDocument(nextTitle, draftContent, true);
      }
    },
    [autoSave, draftContent, saveDocument],
  );

  const handleContentChange = useCallback(
    (nextContent: string) => {
      setDraftContent(nextContent);
      setIsDirty(true);
      setSaveStatus("Unsaved changes");
      if (autoSave) {
        saveDocument(draftTitle, nextContent, true);
      }
    },
    [autoSave, draftTitle, saveDocument],
  );

  const handleInsertSnippet = useCallback(
    (type: MarkdownSnippetType) => {
      const el = textareaRef.current;
      const start = el ? el.selectionStart : draftContent.length;
      const end = el ? el.selectionEnd : draftContent.length;
      const selected = draftContent.slice(start, end) || "text";

      let insert = "";
      switch (type) {
        case "heading":
          insert = `\n## ${selected}\n`;
          break;
        case "bold":
          insert = `**${selected}**`;
          break;
        case "italic":
          insert = `*${selected}*`;
          break;
        case "quote":
          insert = `\n> ${selected}\n`;
          break;
        case "list":
          insert = `\n- ${selected}\n`;
          break;
        case "code":
          insert = `\n\`\`\`\n${selected}\n\`\`\`\n`;
          break;
        case "link":
          insert = `[${selected}](https://example.com)`;
          break;
      }

      const nextValue =
        draftContent.slice(0, start) + insert + draftContent.slice(end);
      handleContentChange(nextValue);

      requestAnimationFrame(() => {
        if (textareaRef.current) {
          const cursorPos = start + insert.length;
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(cursorPos, cursorPos);
        }
      });
    },
    [draftContent, handleContentChange],
  );

  const handleExport = useCallback(
    (action: ExportAction) => {
      let payload = draftContent;
      let label = "Markdown";
      if (action === "html") {
        payload = renderMarkdown(draftContent);
        label = "HTML";
      } else if (action === "text") {
        payload = renderPlainText(draftContent);
        label = "Plain text";
      }

      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        navigator.clipboard.writeText(payload).catch(() => {});
      }

      const msg = `${label} copied to clipboard`;
      setSaveStatus(msg);
      if (isFullPage) {
        setFullPreviewFeedback(msg);
        setTimeout(() => setFullPreviewFeedback(null), 2600);
      }
    },
    [draftContent, isFullPage],
  );

  const handleRestoreVersion = useCallback((version: DocumentVersion) => {
    setDraftContent(version.content);
    setIsDirty(true);
    setSaveStatus("Restored snapshot (unsaved)");
  }, []);

  const handleApplySettings = useCallback(
    (settings: {
      title: string;
      previewMeasure: PreviewMeasure;
      autoSave: boolean;
    }) => {
      setPreviewMeasure(settings.previewMeasure);
      setAutoSave(settings.autoSave);
      saveDocument(settings.title, draftContent, false);
      setSettingsOpen(false);
    },
    [draftContent, saveDocument],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      if (mod && key === "s") {
        e.preventDefault();
        saveDocument(undefined, undefined, false);
      } else if (mod && e.shiftKey && key === "p") {
        e.preventDefault();
        if (activeDoc) setIsFullPage((prev) => !prev);
      } else if (mod && e.key === "/") {
        e.preventDefault();
        setShortcutsOpen(true);
      } else if (
        mod &&
        textareaRef.current &&
        document.activeElement === textareaRef.current
      ) {
        if (key === "b") {
          e.preventDefault();
          handleInsertSnippet("bold");
        } else if (key === "i") {
          e.preventDefault();
          handleInsertSnippet("italic");
        } else if (key === "k") {
          e.preventDefault();
          handleInsertSnippet("link");
        }
      }

      if (
        e.key === "Escape" &&
        isFullPage &&
        !shortcutsOpen &&
        !settingsOpen &&
        !pendingDeleteId
      ) {
        setIsFullPage(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeDoc,
    handleInsertSnippet,
    isFullPage,
    pendingDeleteId,
    saveDocument,
    settingsOpen,
    shortcutsOpen,
  ]);

  const pendingDeleteDoc = useMemo(
    () => docs.find((d) => d.id === pendingDeleteId) ?? null,
    [docs, pendingDeleteId],
  );

  const showEditor = viewMode === "edit" || viewMode === "split";
  const showPreview =
    isFullPage || viewMode === "preview" || viewMode === "split";
  const gridColsClass =
    !isFullPage && viewMode === "split"
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1";

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-hydrated={hasHydrated ? "true" : "false"}
        className="min-h-screen flex bg-light-surface"
      >
        {!isFullPage && !sidebarCollapsed && (
          <DocumentSidebar
            docs={docs}
            activeId={activeId}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onToggleSort={() =>
              setSortBy((prev) => (prev === "recent" ? "alpha" : "recent"))
            }
            onSelectDoc={handleSelectDoc}
            onNewDoc={handleCreateNewDoc}
            onPromptDelete={(id) => setPendingDeleteId(id)}
            onCollapse={() => setSidebarCollapsed(true)}
            onOpenShortcuts={() => setShortcutsOpen(true)}
          />
        )}

        <div className="flex-1 min-w-0 flex flex-col min-h-screen bg-light-surface">
          {!isFullPage ? (
            <WorkspaceToolbar
              hasActiveDoc={Boolean(activeDoc)}
              sidebarCollapsed={sidebarCollapsed}
              onExpandSidebar={() => setSidebarCollapsed(false)}
              title={draftTitle}
              onTitleChange={handleTitleChange}
              saveStatus={saveStatus}
              wordCount={wordCount}
              viewMode={viewMode}
              onChangeMode={setViewMode}
              onEnterFullPreview={() => setIsFullPage(true)}
              onSave={() => saveDocument(undefined, undefined, false)}
              onExport={handleExport}
              historyOpen={historyOpen}
              onToggleHistory={() => setHistoryOpen((prev) => !prev)}
              onOpenSettings={() => setSettingsOpen(true)}
              onPromptDeleteActive={() => {
                if (activeId) setPendingDeleteId(activeId);
              }}
            />
          ) : (
            <FullPreviewBar
              title={draftTitle}
              saveFeedback={fullPreviewFeedback}
              onExport={handleExport}
              onExit={() => setIsFullPage(false)}
            />
          )}

          {!activeDoc ? (
            <main className="flex-1 flex flex-col items-center justify-center p-12 text-center gap-4">
              <span className="w-14 h-14 rounded-full bg-light-surface-container flex items-center justify-center text-light-primary">
                <FileText className="w-7 h-7" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1 max-w-sm">
                <h2 className="font-headline text-[22px] leading-7 font-semibold text-light-on-surface">
                  No documents yet
                </h2>
                <p className="font-body text-[14px] leading-5.5 text-light-on-surface-variant">
                  Create a new Markdown document to start writing and previewing
                  formatted prose.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCreateNewDoc}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-[14px] leading-5 font-semibold hover:bg-light-primary-container transition-colors duration-150"
              >
                <Plus className="w-4.5 h-4.5" aria-hidden="true" />
                <span>Create your first document</span>
              </button>
            </main>
          ) : (
            <main className={`flex-1 grid ${gridColsClass} min-h-0`}>
              {!isFullPage && showEditor && (
                <EditorPane
                  content={draftContent}
                  onChange={handleContentChange}
                  onInsertSnippet={handleInsertSnippet}
                  textareaRef={textareaRef}
                />
              )}
              {showPreview && (
                <PreviewPane
                  content={draftContent}
                  isFullPage={isFullPage}
                  previewMeasure={previewMeasure}
                />
              )}
            </main>
          )}
        </div>

        {!isFullPage && historyOpen && activeDoc && (
          <HistorySidebar
            versions={activeVersions}
            onRestore={handleRestoreVersion}
            onClose={() => setHistoryOpen(false)}
          />
        )}

        <DeleteConfirmModal
          open={Boolean(pendingDeleteDoc)}
          docTitle={pendingDeleteDoc?.title ?? ""}
          onCancel={() => setPendingDeleteId(null)}
          onConfirm={handleConfirmDelete}
        />

        <DocumentSettingsModal
          open={settingsOpen && Boolean(activeDoc)}
          title={draftTitle}
          content={draftContent}
          previewMeasure={previewMeasure}
          autoSave={autoSave}
          onClose={() => setSettingsOpen(false)}
          onApply={handleApplySettings}
        />

        <ShortcutsModal
          open={shortcutsOpen}
          onClose={() => setShortcutsOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
