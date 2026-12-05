"use client";

import { countWords, estimateReadTime, PreviewMeasure } from "@/lib/markdown";
import { useMemo } from "react";

interface PreviewPaneProps {
  content: string;
  isFullPage: boolean;
  previewMeasure: PreviewMeasure;
}

type MdBlock =
  | { type: "h1" | "h2" | "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "quote"; lines: string[] }
  | { type: "code"; code: string }
  | { type: "hr" };

function parseBlocks(md: string): MdBlock[] {
  const lines = (md || "").replace(/\r\n/g, "\n").split("\n");
  const blocks: MdBlock[] = [];
  let inCode = false;
  let codeBuf: string[] = [];
  let currentUl: string[] | null = null;
  let currentOl: string[] | null = null;
  let currentQuote: string[] | null = null;

  const flushLists = () => {
    if (currentUl) {
      blocks.push({ type: "ul", items: currentUl });
      currentUl = null;
    }
    if (currentOl) {
      blocks.push({ type: "ol", items: currentOl });
      currentOl = null;
    }
  };

  const flushQuote = () => {
    if (currentQuote) {
      blocks.push({ type: "quote", lines: currentQuote });
      currentQuote = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith("```")) {
      flushLists();
      flushQuote();
      if (!inCode) {
        inCode = true;
        codeBuf = [];
      } else {
        blocks.push({ type: "code", code: codeBuf.join("\n") });
        inCode = false;
      }
      continue;
    }

    if (inCode) {
      codeBuf.push(line);
      continue;
    }

    const trimmed = line.trim();

    if (trimmed === "") {
      flushLists();
      flushQuote();
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      flushLists();
      flushQuote();
      blocks.push({ type: "hr" });
      continue;
    }

    if (trimmed.startsWith("### ")) {
      flushLists();
      flushQuote();
      blocks.push({ type: "h3", text: trimmed.slice(4) });
      continue;
    }

    if (trimmed.startsWith("## ")) {
      flushLists();
      flushQuote();
      blocks.push({ type: "h2", text: trimmed.slice(3) });
      continue;
    }

    if (trimmed.startsWith("# ")) {
      flushLists();
      flushQuote();
      blocks.push({ type: "h1", text: trimmed.slice(2) });
      continue;
    }

    if (trimmed.startsWith("> ")) {
      flushLists();
      if (!currentQuote) currentQuote = [];
      currentQuote.push(trimmed.slice(2));
      continue;
    } else {
      flushQuote();
    }

    if (/^[-*]\s+/.test(trimmed)) {
      if (currentOl) {
        blocks.push({ type: "ol", items: currentOl });
        currentOl = null;
      }
      if (!currentUl) currentUl = [];
      currentUl.push(trimmed.replace(/^[-*]\s+/, ""));
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      if (currentUl) {
        blocks.push({ type: "ul", items: currentUl });
        currentUl = null;
      }
      if (!currentOl) currentOl = [];
      currentOl.push(trimmed.replace(/^\d+\.\s+/, ""));
      continue;
    }

    flushLists();
    blocks.push({ type: "p", text: trimmed });
  }

  if (inCode) {
    blocks.push({ type: "code", code: codeBuf.join("\n") });
  }
  flushLists();
  flushQuote();

  return blocks;
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex =
    /(`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `tok-${keyIdx++}`;

    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(<code key={key}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(token);
      if (linkMatch) {
        nodes.push(
          <a
            key={key}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function PreviewPane({
  content,
  isFullPage,
  previewMeasure,
}: PreviewPaneProps) {
  const blocks = useMemo(() => parseBlocks(content), [content]);
  const words = useMemo(() => countWords(content), [content]);
  const readMins = estimateReadTime(words);

  const maxWidthClass = previewMeasure === "wide" ? "max-w-4xl" : "max-w-prose";
  const paddingClass = isFullPage ? "py-14 px-8" : "p-8";

  return (
    <section
      aria-label="Formatted preview"
      className="flex flex-col bg-light-surface min-h-0 overflow-y-auto"
    >
      {!isFullPage && (
        <div className="px-6 py-2 bg-light-surface-container-low/40 border-b border-light-outline-variant/40 flex items-center justify-between">
          <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
            Formatted preview
          </span>
          <span className="font-mono text-[12px] leading-4.5 font-medium text-light-on-surface-variant tabular-nums">
            {readMins} min read
          </span>
        </div>
      )}

      <article
        className={`markdown-prose ${paddingClass} ${maxWidthClass} w-full mx-auto`}
      >
        {blocks.length === 0 ? (
          <p className="markdown-prose-empty">
            Nothing to preview yet. Start typing Markdown on the left.
          </p>
        ) : (
          blocks.map((block, idx) => {
            switch (block.type) {
              case "h1":
                return <h1 key={idx}>{renderInline(block.text)}</h1>;
              case "h2":
                return <h2 key={idx}>{renderInline(block.text)}</h2>;
              case "h3":
                return <h3 key={idx}>{renderInline(block.text)}</h3>;
              case "p":
                return <p key={idx}>{renderInline(block.text)}</p>;
              case "ul":
                return (
                  <ul key={idx}>
                    {block.items.map((item, j) => (
                      <li key={j}>{renderInline(item)}</li>
                    ))}
                  </ul>
                );
              case "ol":
                return (
                  <ol key={idx}>
                    {block.items.map((item, j) => (
                      <li key={j}>{renderInline(item)}</li>
                    ))}
                  </ol>
                );
              case "quote":
                return (
                  <blockquote key={idx}>
                    {block.lines.map((line, j) => (
                      <p key={j}>{renderInline(line)}</p>
                    ))}
                  </blockquote>
                );
              case "code":
                return (
                  <pre key={idx}>
                    <code>{block.code}</code>
                  </pre>
                );
              case "hr":
                return <hr key={idx} />;
            }
          })
        )}
      </article>
    </section>
  );
}
