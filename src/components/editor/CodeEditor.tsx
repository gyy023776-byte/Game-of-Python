"use client";

import React, { useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { editor } from "monaco-editor";
import { Code2, RotateCcw } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-52 w-full animate-pulse items-center justify-center rounded-b-xl bg-slate-900 text-xs text-slate-400">
      Loading Python editor...
    </div>
  ),
});

interface CodeEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  onReset?: () => void;
  height?: string;
  label?: string;
}

const QUICK_SYMBOLS: { label: string; insert: string }[] = [
  { label: "Tab (4)", insert: "    " },
  { label: '""', insert: '""' },
  { label: "()", insert: "()" },
  { label: ":", insert: ":" },
  { label: "=", insert: " = " },
  { label: "[]", insert: "[]" },
  { label: "print()", insert: "print()" },
];

export function CodeEditor({
  value,
  onChange,
  onReset,
  height = "220px",
  label = "Python Code Editor",
}: CodeEditorProps) {
  const { theme } = useTheme();
  const [plainMode, setPlainMode] = useState(false);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const insertSnippet = (snippet: string) => {
    if (plainMode || !editorRef.current) {
      const ta = textareaRef.current;
      if (!ta) {
        onChange(value + snippet);
        return;
      }
      const start = ta.selectionStart ?? value.length;
      const end = ta.selectionEnd ?? value.length;
      const next = value.slice(0, start) + snippet + value.slice(end);
      onChange(next);
      window.requestAnimationFrame(() => {
        ta.focus();
        ta.setSelectionRange(start + snippet.length, start + snippet.length);
      });
      return;
    }

    const ed = editorRef.current;
    const selection = ed.getSelection();
    if (!selection) return;
    ed.executeEdits("quick-symbol", [
      {
        range: selection,
        text: snippet,
        forceMoveMarkers: true,
      },
    ]);
    ed.focus();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-950">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/80 px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <Code2 className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden="true" />
          <span>{label}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlainMode((m) => !m)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {plainMode ? "Rich Editor" : "Simple Mode"}
          </button>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Quick Symbols Bar (especially helpful on mobile keyboards) */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/60"
        role="toolbar"
        aria-label="Quick Python symbol shortcuts"
      >
        <span className="shrink-0 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Insert:
        </span>
        {QUICK_SYMBOLS.map((sym) => (
          <button
            key={sym.label}
            type="button"
            onClick={() => insertSnippet(sym.insert)}
            className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-800 hover:border-brand-400 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {sym.label}
          </button>
        ))}
      </div>

      {plainMode ? (
        <textarea
          ref={textareaRef}
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          style={{ height }}
          className="w-full resize-y bg-white p-3 font-mono text-sm leading-relaxed text-slate-900 focus:outline-none dark:bg-slate-950 dark:text-slate-100"
        />
      ) : (
        <MonacoEditor
          height={height}
          language="python"
          theme={theme === "dark" ? "vs-dark" : "light"}
          value={value}
          onChange={(val) => onChange(val ?? "")}
          onMount={(ed) => {
            editorRef.current = ed;
          }}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineHeight: 22,
            tabSize: 4,
            insertSpaces: true,
            scrollBeyondLastLine: false,
            wordWrap: "on",
            automaticLayout: true,
            padding: { top: 12, bottom: 12 },
            accessibilitySupport: "on",
          }}
        />
      )}
    </div>
  );
}
