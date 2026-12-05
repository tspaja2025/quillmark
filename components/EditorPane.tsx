"use client";

import { MarkdownSnippetType } from "@/lib/markdown";
import { Code, LinkIcon, List, Quote } from "lucide-react";

interface EditorPaneProps {
  content: string;
  onChange: (next: string) => void;
  onInsertSnippet: (type: MarkdownSnippetType) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}

export function EditorPane({
  content,
  onChange,
  onInsertSnippet,
  textareaRef,
}: EditorPaneProps) {
  return (
    <section
      aria-label="Markdown editor"
      className="flex flex-col bg-light-surface-container-lowest border-r border-light-outline-variant/50 min-h-0"
    >
      <div className="px-5 py-2 bg-light-surface-container-low/60 border-b border-light-outline-variant/40 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onInsertSnippet("heading")}
            title="Heading"
            aria-label="Insert heading"
            className="px-2 py-1 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-mono text-[12px] leading-4.5 font-medium transition-colors"
          >
            H2
          </button>
          <button
            type="button"
            onClick={() => onInsertSnippet("bold")}
            title="Bold (Cmd+B)"
            aria-label="Insert bold text"
            className="px-2 py-1 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-body text-[14px] leading-5 font-bold transition-colors"
          >
            B
          </button>
          <button
            type="button"
            onClick={() => onInsertSnippet("italic")}
            title="Italic (Cmd+I)"
            aria-label="Insert italic text"
            className="px-2 py-1 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-headline italic text-[15px] leading-5 transition-colors"
          >
            I
          </button>

          <span
            className="w-px h-4 bg-light-outline-variant/60 mx-1"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={() => onInsertSnippet("quote")}
            title="Blockquote"
            aria-label="Insert blockquote"
            className="inline-flex items-center justify-center w-7 h-7 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors"
          >
            <Quote className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onInsertSnippet("list")}
            title="Bullet list"
            aria-label="Insert bullet list"
            className="inline-flex items-center justify-center w-7 h-7 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors"
          >
            <List className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onInsertSnippet("code")}
            title="Code block"
            aria-label="Insert code block"
            className="inline-flex items-center justify-center w-7 h-7 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors"
          >
            <Code className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onInsertSnippet("link")}
            title="Link (Cmd+K)"
            aria-label="Insert link"
            className="inline-flex items-center justify-center w-7 h-7 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors"
          >
            <LinkIcon className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
          Markdown
        </span>
      </div>

      <label htmlFor="markdown-input" className="sr-only">
        Markdown source
      </label>
      <textarea
        ref={textareaRef}
        id="markdown-input"
        value={content}
        onChange={(e) => onChange(e.target.value)}
        spellCheck
        placeholder="Begin writing in Markdown..."
        className="flex-1 w-full min-h-105 p-6 bg-light-surface-container-lowest text-light-on-surface font-mono text-[14px] leading-6 border-0 resize-none focus:ring-0 focus:outline-none placeholder:text-light-on-surface-variant/60"
      />
    </section>
  );
}
