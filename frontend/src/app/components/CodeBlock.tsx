"use client";

import { useState } from "react";

interface CodeBlockProps {
  code: string;
  language: string;
  isStreaming: boolean;
}

export default function CodeBlock({ code, language, isStreaming }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Basic syntax highlighting logic (custom without heavy external libs for now)
  const highlightCode = (str: string) => {
    if (!str) return null;

    // Simple line parsing
    const lines = str.split("\n");

    return lines.map((line, i) => {
      // More robust tokenization to avoid replacing inside already replaced HTML tags
      const tokenRegex = /(".*?"|'.*?'|\/\/.*|#.*|\b(?:const|let|var|function|return|import|from|export|default|class|extends|if|else|for|while|await|async|try|catch|def|True|False|None)\b|\b[A-Z][a-zA-Z0-9_]*\b|\b\d+\b)/g;
      
      const escapedLine = line
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      const coloredLine = escapedLine.replace(tokenRegex, (match) => {
        if (match.startsWith('"') || match.startsWith("'")) {
          return `<span class="text-green-400">${match}</span>`;
        }
        if (match.startsWith('//') || match.startsWith('#')) {
          return `<span class="text-ash italic">${match}</span>`;
        }
        if (/^(const|let|var|function|return|import|from|export|default|class|extends|if|else|for|while|await|async|try|catch|def|True|False|None)$/.test(match)) {
          return `<span class="text-accent-bright">${match}</span>`;
        }
        if (/^[A-Z][a-zA-Z0-9_]*$/.test(match)) {
          return `<span class="text-yellow-300">${match}</span>`;
        }
        if (/^\d+$/.test(match)) {
          return `<span class="text-purple-400">${match}</span>`;
        }
        return match;
      });

      return (
        <div key={i} className="table-row">
          <span className="table-cell text-right pr-4 select-none text-white/20 text-xs tabular-nums min-w-[2rem]">
            {i + 1}
          </span>
          <span
            className="table-cell whitespace-pre-wrap break-all"
            dangerouslySetInnerHTML={{ __html: coloredLine || " " }}
          />
        </div>
      );
    });
  };

  return (
    <div className="relative group overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0f] shadow-2xl flex flex-col h-full max-h-[70vh]">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-ash bg-white/5 px-2 py-1 rounded">
            {language || "code"}
          </span>
          {isStreaming && (
            <span className="flex items-center gap-1.5 text-xs text-accent-bright animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-bright" />
              generating...
            </span>
          )}
        </div>

        <button
          onClick={handleCopy}
          disabled={!code || isStreaming}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
            copied
              ? "bg-green-500/20 text-green-400"
              : "bg-white/5 text-ash hover:bg-white/10 hover:text-bone disabled:opacity-50 disabled:cursor-not-allowed"
          }`}
        >
          {copied ? (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
              Copied
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>

      {/* Code Area */}
      <div className="flex-1 overflow-auto p-4 custom-scrollbar">
        {!code && !isStreaming ? (
          <div className="h-full flex flex-col items-center justify-center text-ash/40 gap-3">
            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" />
            </svg>
            <p className="text-sm font-medium">Awaiting prompt...</p>
          </div>
        ) : (
          <div className="table font-mono text-sm leading-relaxed text-bone w-full">
            {highlightCode(code)}
            {isStreaming && (
              <div className="table-row">
                <span className="table-cell text-right pr-4 select-none text-white/20 text-xs tabular-nums"></span>
                <span className="table-cell">
                  <span className="inline-block w-2h-4 bg-accent-bright animate-typing-cursor border-r-2" />
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Custom Scrollbar CSS scoped to this component */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(108, 99, 255, 0.5);
        }
      `}</style>
    </div>
  );
}
