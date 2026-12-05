export interface QuillDocument {
  id: string;
  title: string;
  updatedAt: string;
  content: string;
}

export interface DocumentVersion {
  id: string;
  label: string;
  timestamp: string;
  content: string;
}

export type ViewMode = "edit" | "split" | "preview";
export type SortOrder = "recent" | "alpha";
export type PreviewMeasure = "prose" | "wide";
export type ExportAction = "markdown" | "html" | "text";
export type MarkdownSnippetType =
  "heading" | "bold" | "italic" | "quote" | "list" | "code" | "link";

export const STORAGE_KEY = "quillmark_docs_v1";
export const VERSIONS_STORAGE_KEY = "quillmark_versions_v1";

export const DEFAULT_DOCS: QuillDocument[] = [
  {
    id: "doc-calm-software",
    title: "On Calm Software",
    updatedAt: "Today, 1:42 PM",
    content: `# On Calm Software

Good tools stay out of the way of your thinking. When an interface demands constant configuration, every writing session begins with maintenance instead of prose.

## Three Principles for Quiet Tools

- **Respect the blank page.** Keep chrome minimal until the writer asks for it.
- **Separate source from presentation.** Monospace for structure, serif for reading.
- **Make state obvious.** A writer should never wonder whether a draft is saved.

> "Simplicity is about subtracting the obvious and adding the meaningful." — John Maeda

### Quick Keyboard Habits

Use \`Cmd + S\` to save any document immediately, or switch to **Full preview** when proofing long-form arguments before sharing with your team.

\`\`\`markdown
# Example Outline
1. Problem statement
2. Evidence & field notes
3. Proposed direction
\`\`\`

---

*Drafted in Quillmark Editorial.*`,
  },
  {
    id: "doc-typography-browser",
    title: "Typography in the Browser",
    updatedAt: "Yesterday",
    content: `# Typography in the Browser

Readable prose depends on three measurements working together: **measure**, **leading**, and **contrast**.

## Measure & Rhythm

Keep line lengths between \`55\` and \`70\` characters. Anything wider forces the eye to hunt when returning to the left margin.

- **Headings:** Newsreader at 600 weight for editorial authority
- **Body prose:** Lato at 16px with 26px line height
- **Source code:** Red Hat Mono for clear punctuation`,
  },
  {
    id: "doc-user-study",
    title: "User Study Synthesis: Q4",
    updatedAt: "Dec 2",
    content: `# User Study Synthesis: Q4

## Key Findings

1. **Researchers prefer single-click full preview** when reviewing interview transcripts with stakeholders.
2. **Inline document naming** reduced lost drafts by 42% compared to modal save dialogs.
3. **Warm paper backgrounds** lowered reported eye fatigue during 90-minute writing blocks.

> Participants consistently described dark-mode editors as "feeling like a terminal" rather than a writing space.`,
  },
  {
    id: "doc-reading-list",
    title: "Reading List 2026",
    updatedAt: "Nov 28",
    content: `# Reading List 2026

A working collection of essays and books on editorial systems and software craft.

- *The Elements of Typographic Style* — Robert Bringhurst
- *Designing Data-Intensive Applications* — Martin Kleppmann
- [Tools for Thought](https://numinous.productions/ttft/) — Andy Matuschak`,
  },
];

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInline(text: string): string {
  let s = escapeHtml(text);
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
  );
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return s;
}

export function renderMarkdown(md: string): string {
  const lines = (md || "").replace(/\r\n/g, "\n").split("\n");
  let html = "";
  let inCode = false;
  let codeBuf: string[] = [];
  let inUl = false;
  let inOl = false;
  let inQuote = false;

  const closeLists = () => {
    if (inUl) {
      html += "</ul>";
      inUl = false;
    }
    if (inOl) {
      html += "</ol>";
      inOl = false;
    }
  };

  const closeQuote = () => {
    if (inQuote) {
      html += "</blockquote>";
      inQuote = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith("```")) {
      closeLists();
      closeQuote();
      if (!inCode) {
        inCode = true;
        codeBuf = [];
      } else {
        html += `<pre><code>${escapeHtml(codeBuf.join("\n"))}</code></pre>`;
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
      closeLists();
      closeQuote();
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      closeLists();
      closeQuote();
      html += "<hr>";
      continue;
    }

    if (trimmed.startsWith("### ")) {
      closeLists();
      closeQuote();
      html += `<h2>${formatInline(trimmed.slice(3))}</h2>`;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      closeLists();
      closeQuote();
      html += `<h2>${formatInline(trimmed.slice(3))}</h2>`;
      continue;
    }

    if (trimmed.startsWith("# ")) {
      closeLists();
      closeQuote();
      html += `<h1>${formatInline(trimmed.slice(2))}</h1>`;
      continue;
    }

    if (trimmed.startsWith("> ")) {
      closeLists();
      if (!inQuote) {
        html += "<blockquote>";
        inQuote = true;
      }
      html += `<p>${formatInline(trimmed.slice(2))}</p>`;
      continue;
    } else {
      closeQuote();
    }

    if (/^[-*]\s+/.test(trimmed)) {
      if (inOl) {
        html += "</ol>";
        inOl = false;
      }
      if (!inUl) {
        html += "<ul>";
        inUl = true;
      }
      html += `<li>${formatInline(trimmed.replace(/^[-*]\s+/, ""))}</li>`;
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      if (inUl) {
        html += "</ul>";
        inUl = false;
      }
      if (!inOl) {
        html += "<ol>";
        inOl = true;
      }
      html += `<li>${formatInline(trimmed.replace(/^\d+\.\s+/, ""))}</li>`;
      continue;
    }

    closeLists();
    html += `<p>${formatInline(trimmed)}</p>`;
  }

  if (inCode) {
    html += `<pre><code>${escapeHtml(codeBuf.join("\n"))}</code></pre>`;
  }
  closeLists();
  closeQuote();

  return (
    html ||
    '<p class="markdown-prose-empty">Nothing to preview yet. Start typing Markdown on the left.</p>'
  );
}

export function renderPlainText(md: string): string {
  return (md || "")
    .replace(/```[\s\S]*?```/g, (block) =>
      block.replace(/^```[^\n]*\n?/, "").replace(/```$/, ""),
    )
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s+/gm, "")
    .replace(/^[-*]\s+/gm, "• ")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^---+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function countWords(text: string): number {
  const cleaned = (text || "").trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function estimateReadTime(words: number): number {
  return Math.max(1, Math.ceil(words / 20));
}

export function toSlug(title: string): string {
  const slug = (title || "untitled-document")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "untitled-document"}.md`;
}
