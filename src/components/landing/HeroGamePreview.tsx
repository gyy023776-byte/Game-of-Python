"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Play, RotateCcw, Sparkles } from "lucide-react";

const PREVIEW_OPTIONS = [
  { label: "Hi Ada!", correct: true },
  { label: "Hi name!", correct: false },
  { label: "Hi + name", correct: false },
];

export function HeroGamePreview() {
  const [selected, setSelected] = useState<string | null>(null);

  const selectedObj = PREVIEW_OPTIONS.find((o) => o.label === selected);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-6"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-rose-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" />
          <span className="ml-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Mini-Game Preview · Output Predictor
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
          <Sparkles className="h-3 w-3" aria-hidden="true" /> +15 XP
        </span>
      </div>

      <div className="mt-4 rounded-xl bg-slate-950 p-4 font-mono text-sm text-slate-100">
        <motion.div
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
        >
          <span className="text-sky-400">name</span>{" "}
          <span className="text-slate-400">=</span>{" "}
          <span className="text-amber-300">&quot;Ada&quot;</span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="mt-1"
        >
          <span className="text-indigo-400">print</span>
          <span className="text-slate-300">(</span>
          <span className="text-amber-300">&quot;Hi &quot;</span>{" "}
          <span className="text-slate-400">+</span>{" "}
          <span className="text-sky-400">name</span>{" "}
          <span className="text-slate-400">+</span>{" "}
          <span className="text-amber-300">&quot;!&quot;</span>
          <span className="text-slate-300">)</span>
        </motion.div>
      </div>

      <p className="mt-4 text-sm font-medium text-slate-700 dark:text-slate-200">
        What will Python print on screen? Try clicking an answer:
      </p>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {PREVIEW_OPTIONS.map((opt) => {
          const isChosen = selected === opt.label;
          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => setSelected(opt.label)}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 font-mono text-sm font-semibold transition ${
                isChosen
                  ? opt.correct
                    ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                  : "border-slate-200 bg-slate-50 text-slate-800 hover:border-brand-400 hover:bg-brand-50/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-brand-500"
              }`}
            >
              <Play className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              {opt.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {selectedObj && (
          <motion.div
            key={selectedObj.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`mt-4 flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm ${
              selectedObj.correct
                ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                : "bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200"
            }`}
          >
            <div className="flex items-center gap-2">
              {selectedObj.correct && (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {selectedObj.correct
                  ? 'Spot on! Python replaces name with "Ada" to print Hi Ada!.'
                  : 'Close! Remember name is a variable holding "Ada", not the word "name".'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Reset preview"
              className="ml-2 rounded-md p-1 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
