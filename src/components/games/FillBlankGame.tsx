"use client";

import React, { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { normalizeOutput, pyodideRunner } from "@/lib/pyodide-client";

interface FillBlankGameProps {
  starterCode: string;
  blanks: string[];
  wordBank?: string[];
  expectedOutput?: string;
  initialAnswers?: string[];
  onAnswersChange?: (answers: string[]) => void;
  onSubmit: (result: {
    passed: boolean;
    submittedCode: string;
    feedback: string;
    errorDetail?: string;
  }) => void;
}

export function FillBlankGame({
  starterCode,
  blanks,
  wordBank = [],
  expectedOutput,
  initialAnswers,
  onAnswersChange,
  onSubmit,
}: FillBlankGameProps) {
  const parts = starterCode.split("___");
  const blankCount = Math.max(1, parts.length - 1);
  const [answers, setAnswers] = useState<string[]>(() =>
    initialAnswers && initialAnswers.length === blankCount
      ? initialAnswers
      : Array.from({ length: blankCount }, () => "")
  );
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setAnswers(
      initialAnswers && initialAnswers.length === blankCount
        ? initialAnswers
        : Array.from({ length: blankCount }, () => "")
    );
  }, [starterCode, blankCount, initialAnswers]);

  const assembleCode = () => {
    let result = "";
    for (let i = 0; i < parts.length; i++) {
      result += parts[i];
      if (i < blankCount) {
        result += answers[i] ?? "";
      }
    }
    return result;
  };

  const applyChip = (chip: string) => {
    const firstEmpty = answers.findIndex((a) => a.trim() === "");
    const targetIdx = firstEmpty >= 0 ? firstEmpty : 0;
    const next = [...answers];
    next[targetIdx] = chip;
    setAnswers(next);
    onAnswersChange?.(next);
  };

  const handleCheck = async () => {
    const code = assembleCode();
    const tokenMatch =
      blanks.length === blankCount &&
      answers.every((ans, idx) => ans.trim() === blanks[idx].trim());

    if (expectedOutput !== undefined) {
      setRunning(true);
      try {
        const res = await pyodideRunner.runCode(code);
        if (res.ok && normalizeOutput(res.stdout) === normalizeOutput(expectedOutput)) {
          onSubmit({
            passed: true,
            submittedCode: code,
            feedback: `Nice! Your code ran and printed "${normalizeOutput(res.stdout)}".`,
          });
          return;
        }
        onSubmit({
          passed: false,
          submittedCode: code,
          feedback: res.friendlyError
            ? `${res.friendlyError.title}: ${res.friendlyError.explanation}`
            : `Your code printed "${normalizeOutput(res.stdout) || "(nothing)"}", expected "${normalizeOutput(expectedOutput)}".`,
          errorDetail: res.friendlyError?.suggestion,
        });
      } finally {
        setRunning(false);
      }
      return;
    }

    onSubmit({
      passed: tokenMatch,
      submittedCode: code,
      feedback: tokenMatch
        ? "Spot on! You filled in the exact Python syntax."
        : "That blank doesn't quite fit yet — check the word bank or reveal a hint!",
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-slate-950 p-4 font-mono text-sm leading-loose text-slate-100">
        <div className="whitespace-pre-wrap">
          {parts.map((part, idx) => (
            <React.Fragment key={idx}>
              <span>{part}</span>
              {idx < blankCount && (
                <input
                  type="text"
                  value={answers[idx] ?? ""}
                  onChange={(e) => {
                    const next = [...answers];
                    next[idx] = e.target.value;
                    setAnswers(next);
                    onAnswersChange?.(next);
                  }}
                  aria-label={`Blank ${idx + 1}`}
                  placeholder="___"
                  className="mx-1 inline-block w-24 rounded-md border border-brand-400 bg-slate-900 px-2 py-0.5 text-center font-mono text-sm font-bold text-amber-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {wordBank.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Word bank:
          </span>
          {wordBank.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => applyChip(chip)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1 font-mono text-xs font-semibold text-slate-800 hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {chip}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={running}
        onClick={handleCheck}
        className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
      >
        {running ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Check className="h-4 w-4" aria-hidden="true" />
        )}
        {running ? "Running in Python..." : "Run & Check"}
      </button>
    </div>
  );
}
