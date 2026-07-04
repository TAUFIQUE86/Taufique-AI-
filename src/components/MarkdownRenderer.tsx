import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null;

  // Split text by code block markers (```lang\ncode\n```)
  const parts = content.split(/(```[a-zA-Z0-9+#-]*\n[\s\S]*?\n```)/g);

  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
      {parts.map((part, index) => {
        if (part.startsWith("```")) {
          const match = part.match(/```([a-zA-Z0-9+#-]+)?\n([\s\S]*?)\n?```/);
          const lang = match ? match[1] || "code" : "code";
          const code = match ? match[2] : part.slice(3, -3);
          return <CodeBlock key={index} code={code} language={lang} />;
        } else {
          return <RichText key={index} text={part} />;
        }
      })}
    </div>
  );
}

function CodeBlock({ code, language }: { code: string; language: string; key?: any }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 shadow-sm font-sans">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-950 border-b border-slate-850 text-xs text-slate-400 font-mono">
        <span>{language.toLowerCase()}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-800 transition-colors text-slate-300 hover:text-white"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-sm text-slate-100 select-text leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function RichText({ text }: { text: string; key?: any }) {
  const lines = text.split("\n");
  
  // Group consecutive list items into standard container lists
  const renderedElements: React.ReactNode[] = [];
  let currentList: { type: "ordered" | "unordered"; items: string[] } | null = null;

  const pushCurrentList = (key: string | number) => {
    if (currentList) {
      if (currentList.type === "unordered") {
        renderedElements.push(
          <ul key={`ul-${key}`} className="list-disc pl-5 my-2 space-y-1 text-slate-700 dark:text-slate-300">
            {currentList.items.map((item, idx) => (
              <li key={idx}>{parseInline(item)}</li>
            ))}
          </ul>
        );
      } else {
        renderedElements.push(
          <ol key={`ol-${key}`} className="list-decimal pl-5 my-2 space-y-1 text-slate-700 dark:text-slate-300">
            {currentList.items.map((item, idx) => (
              <li key={idx}>{parseInline(item)}</li>
            ))}
          </ol>
        );
      }
      currentList = null;
    }
  };

  lines.forEach((line, idx) => {
    // 1. Unordered lists
    if (line.startsWith("* ") || line.startsWith("- ")) {
      const itemContent = line.slice(2);
      if (currentList && currentList.type === "unordered") {
        currentList.items.push(itemContent);
      } else {
        pushCurrentList(idx);
        currentList = { type: "unordered", items: [itemContent] };
      }
      return;
    }

    // 2. Ordered lists
    const numMatch = line.match(/^(\d+)\.\s(.*)/);
    if (numMatch) {
      const itemContent = numMatch[2];
      if (currentList && currentList.type === "ordered") {
        currentList.items.push(itemContent);
      } else {
        pushCurrentList(idx);
        currentList = { type: "ordered", items: [itemContent] };
      }
      return;
    }

    // If it's not a list item, push any active list to renders
    pushCurrentList(idx);

    // 3. Headings
    if (line.startsWith("### ")) {
      renderedElements.push(
        <h3 key={idx} className="text-base font-semibold text-slate-900 dark:text-white mt-4 mb-2">
          {parseInline(line.slice(4))}
        </h3>
      );
      return;
    }
    if (line.startsWith("## ")) {
      renderedElements.push(
        <h2 key={idx} className="text-lg font-bold text-slate-900 dark:text-white mt-4 mb-2">
          {parseInline(line.slice(3))}
        </h2>
      );
      return;
    }
    if (line.startsWith("# ")) {
      renderedElements.push(
        <h1 key={idx} className="text-xl font-extrabold text-slate-900 dark:text-white mt-4 mb-2">
          {parseInline(line.slice(2))}
        </h1>
      );
      return;
    }

    // 4. Blockquotes
    if (line.startsWith("> ")) {
      renderedElements.push(
        <blockquote key={idx} className="border-l-4 border-emerald-500 pl-4 py-1.5 my-2 italic text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/40 rounded-r">
          {parseInline(line.slice(2))}
        </blockquote>
      );
      return;
    }

    // 5. Paragraphs & Spacing
    if (line.trim() === "") {
      renderedElements.push(<div key={idx} className="h-2" />);
      return;
    }

    // Normal text paragraph
    renderedElements.push(
      <p key={idx} className="text-slate-700 dark:text-slate-300 my-1">
        {parseInline(line)}
      </p>
    );
  });

  // Handle trailing list
  pushCurrentList("trail");

  return <div className="space-y-1">{renderedElements}</div>;
}

function parseInline(text: string): React.ReactNode[] {
  let currentElements: React.ReactNode[] = [text];

  // 1. Render inline backticks: `code`
  let nextElements: React.ReactNode[] = [];
  for (const element of currentElements) {
    if (typeof element === "string") {
      const segments = element.split(/`([^`]+)`/g);
      segments.forEach((seg, idx) => {
        if (idx % 2 === 1) {
          nextElements.push(
            <code key={idx} className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono text-xs rounded border border-slate-200 dark:border-slate-700">
              {seg}
            </code>
          );
        } else if (seg) {
          nextElements.push(seg);
        }
      });
    } else {
      nextElements.push(element);
    }
  }
  currentElements = nextElements;

  // 2. Render bold: **text**
  nextElements = [];
  for (const element of currentElements) {
    if (typeof element === "string") {
      const segments = element.split(/\*\*([^*]+)\*\*/g);
      segments.forEach((seg, idx) => {
        if (idx % 2 === 1) {
          nextElements.push(
            <strong key={idx} className="font-semibold text-slate-950 dark:text-white">
              {seg}
            </strong>
          );
        } else if (seg) {
          nextElements.push(seg);
        }
      });
    } else {
      nextElements.push(element);
    }
  }
  currentElements = nextElements;

  // 3. Render links: [text](url)
  nextElements = [];
  for (const element of currentElements) {
    if (typeof element === "string") {
      const segments = element.split(/\[([^\]]+)\]\(([^)]+)\)/g);
      let i = 0;
      while (i < segments.length) {
        if (i % 3 === 0) {
          if (segments[i]) nextElements.push(segments[i]);
          i++;
        } else {
          const linkText = segments[i];
          const linkUrl = segments[i + 1];
          nextElements.push(
            <a
              key={i}
              href={linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
            >
              {linkText}
            </a>
          );
          i += 2;
        }
      }
    } else {
      nextElements.push(element);
    }
  }
  currentElements = nextElements;

  return currentElements;
}
