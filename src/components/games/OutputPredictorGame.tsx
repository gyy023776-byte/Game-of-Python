"use client";

import React, { useEffect, useState } from "react";
import { Play } from "lucide-react";

interface OutputPredictorGameProps {
  code: string;
  options: string[];
  correctAnswer: string;
  onSubmit: (result: { passed: boolean; submittedCode: string; feedback: string }) => void;
}

export function OutputPredictorGame({
  code,
  options,
  correctAnswer,
  onSubmit,
}: OutputPredictorGameProps) {
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [code, correctAnswer]);

  const handleChoose = (option: string) => {
    setSelected(option);
    const passed = option === correctAnswer;
    onSubmit({
      passed,
      submittedCode: option,
      feedback: passed
        ? `Exactly right! This snippet produces "${correctAnswer}".`
        : `Not "${option}" — trace each line carefully from top to bottom and try another option.`,
    });
  };

  return (
    <div className="space-y-4">
      <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-sm leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {options.map((option) => {
          const isChosen = selected === option;
          const isCorrect = option === correctAnswer;
          return (
            <button
              key={option}
              type="button"
              onClick={() => handleChoose(option)}
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left font-mono text-sm font-semibold transition ${
                isChosen
                  ? isCorrect
                    ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
                    : "border-amber-500 bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
                  : "border-slate-200 bg-white text-slate-800 hover:border-brand-400 hover:bg-brand-50/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              }`}
            >
              <Play className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
              <span>{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
