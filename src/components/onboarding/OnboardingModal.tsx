"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, Rocket, Sparkles, X } from "lucide-react";
import { ExperienceLevelValue } from "@/lib/guest-storage";
import { getDictionary } from "@/lib/i18n";

interface OnboardingModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (experience: ExperienceLevelValue) => Promise<void>;
}

const OPTIONS: {
  value: ExperienceLevelValue;
  icon: typeof Sparkles;
  accent: string;
}[] = [
  {
    value: "NONE",
    icon: Sparkles,
    accent: "border-indigo-200 bg-indigo-50/70 dark:border-indigo-800 dark:bg-indigo-950/40",
  },
  {
    value: "SOME",
    icon: Compass,
    accent: "border-sky-200 bg-sky-50/70 dark:border-sky-800 dark:bg-sky-950/40",
  },
  {
    value: "EXPERIENCED",
    icon: Rocket,
    accent: "border-teal-200 bg-teal-50/70 dark:border-teal-800 dark:bg-teal-950/40",
  },
];

export function OnboardingModal({
  open,
  onClose,
  onSelect,
}: OnboardingModalProps) {
  const [submitting, setSubmitting] = useState<ExperienceLevelValue | null>(null);
  const dict = getDictionary("en");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleChoose = async (value: ExperienceLevelValue) => {
    setSubmitting(value);
    try {
      await onSelect(value);
      onClose();
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="onboarding-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close onboarding quiz"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Quick 1-Step Setup
            </p>
            <h2
              id="onboarding-title"
              className="mt-1 text-2xl font-bold text-slate-900 dark:text-white"
            >
              {dict.onboarding.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {dict.onboarding.subtitle}
            </p>

            <div className="mt-5 space-y-3">
              {OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const copy = dict.onboarding.options[opt.value];
                const isBusy = submitting === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={submitting !== null}
                    onClick={() => handleChoose(opt.value)}
                    className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition hover:shadow-md disabled:opacity-60 ${opt.accent}`}
                  >
                    <span className="mt-0.5 rounded-lg bg-white p-2 text-brand-600 shadow-sm dark:bg-slate-900 dark:text-brand-400">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {copy.label} {isBusy ? "…" : ""}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                        {copy.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
