import React from "react";

interface MarkdownRendererProps {
  text: string;
}

export default function MarkdownRenderer({ text }: MarkdownRendererProps) {
  if (!text) return null;

  // Split text by lines
  const lines = text.split("\n");

  const renderLine = (line: string, index: number) => {
    const trimmed = line.trim();

    // Headers
    if (trimmed.startsWith("### ")) {
      return (
        <h4 key={index} className="text-lg font-display font-semibold text-emerald-400 mt-5 mb-2 flex items-center gap-2">
          {parseInline(trimmed.substring(4))}
        </h4>
      );
    }
    if (trimmed.startsWith("## ")) {
      return (
        <h3 key={index} className="text-xl font-display font-bold text-white border-b border-slate-800 pb-1 mt-6 mb-3 flex items-center gap-2">
          {parseInline(trimmed.substring(3))}
        </h3>
      );
    }
    if (trimmed.startsWith("# ")) {
      return (
        <h2 key={index} className="text-2xl font-display font-extrabold text-white mt-8 mb-4 tracking-tight">
          {parseInline(trimmed.substring(2))}
        </h2>
      );
    }

    // List items
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      return (
        <li key={index} className="text-slate-300 ml-4 pl-1 list-none flex items-start gap-2.5 my-1.5 leading-relaxed">
          <span className="text-emerald-500 mt-1.5 text-xs select-none">●</span>
          <span>{parseInline(trimmed.substring(2))}</span>
        </li>
      );
    }

    // Numbered lists
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
    if (numMatch) {
      return (
        <li key={index} className="text-slate-300 ml-4 pl-1 list-none flex items-start gap-2.5 my-1.5 leading-relaxed">
          <span className="text-emerald-400 font-mono font-bold text-xs mt-0.5 min-w-[16px]">{numMatch[1]}.</span>
          <span>{parseInline(numMatch[2])}</span>
        </li>
      );
    }

    // Empty lines
    if (trimmed === "") {
      return <div key={index} className="h-2" />;
    }

    // Standard paragraph
    return (
      <p key={index} className="text-slate-300 my-2 leading-relaxed font-sans text-sm md:text-base">
        {parseInline(trimmed)}
      </p>
    );
  };

  // Helper to parse bold (**bold**) and inline code (`code`)
  const parseInline = (textStr: string): React.ReactNode[] => {
    // Regex split for bold text
    const parts = textStr.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-semibold text-emerald-300">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={i} className="px-1.5 py-0.5 bg-slate-950 text-emerald-400 font-mono text-xs rounded border border-slate-800">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  return (
    <div className="space-y-1 py-1 text-slate-300">
      {lines.map((line, index) => renderLine(line, index))}
    </div>
  );
}
