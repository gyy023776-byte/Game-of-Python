"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Gamepad2,
  Sparkles,
  Trophy,
  Video,
} from "lucide-react";
import { useProgress } from "@/components/providers/ProgressProvider";
import { getDictionary } from "@/lib/i18n";
import { WORLDS, CURRICULUM_TOPICS } from "@/lib/curriculum";
import { getLastVisitedTopic } from "@/lib/lesson-resume";
import { HeroGamePreview } from "./HeroGamePreview";
import { OnboardingModal } from "@/components/onboarding/OnboardingModal";

const STEP_ICONS = [BookOpen, Gamepad2, Trophy];

export function LandingContent() {
  const router = useRouter();
  const dict = getDictionary("en");
  const {
    xp,
    level,
    overallPercent,
    completedTopicsCount,
    totalTopicsCount,
    onboardingCompleted,
    completeOnboarding,
    isGuest,
  } = useProgress();
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const isReturning = xp > 0 || completedTopicsCount > 0 || onboardingCompleted;

  const handleStartPlaying = () => {
    if (!onboardingCompleted) {
      setOnboardingOpen(true);
    } else {
      const lastSlug = getLastVisitedTopic();
      router.push(lastSlug ? `/topics/${lastSlug}` : "/topics");
    }
  };

  return (
    <div className="pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-brand-50/70 via-white to-white py-14 dark:border-slate-800 dark:from-brand-950/30 dark:via-slate-950 dark:to-slate-950 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {dict.hero.badge}
              </span>

              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                {dict.appName}
              </h1>
              <p className="mt-2 text-lg font-medium text-brand-700 dark:text-brand-300">
                {dict.hero.title}
              </p>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {dict.hero.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleStartPlaying}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-base font-semibold text-white shadow-md transition hover:bg-brand-700"
                >
                  {isReturning ? dict.hero.continuePlaying : dict.hero.startPlaying}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <Link
                  href="/topics"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {isGuest ? dict.hero.continueGuest : "Open Topic Map"}
                </Link>
              </div>

              {isReturning && (
                <div
                  className="mt-7 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
                  aria-label="Your overall course progress"
                >
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span className="text-slate-800 dark:text-slate-100">
                      Your Progress · Level {level} ({xp} XP)
                    </span>
                    <span className="text-brand-700 dark:text-brand-300">
                      {completedTopicsCount}/{totalTopicsCount} topics ({overallPercent}%)
                    </span>
                  </div>
                  <div
                    className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
                    role="progressbar"
                    aria-valuenow={overallPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-500 to-sky-500 transition-all duration-500"
                      style={{ width: `${Math.max(4, overallPercent)}%` }}
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          <div className="lg:col-span-6">
            <HeroGamePreview />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            {dict.howItWorks.heading}
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            {dict.howItWorks.subheading}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {dict.howItWorks.steps.map((step, idx) => {
            const Icon = STEP_ICONS[idx] ?? Sparkles;
            return (
              <div
                key={step.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7 Worlds Curriculum Preview */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                7 Worlds · {CURRICULUM_TOPICS.length} Bite-Sized Topics
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Follow the guided level map from Hello World to Decorators &amp; Iterators.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              <Video className="h-3.5 w-3.5" aria-hidden="true" />
              AI Explainer Videos on 9 difficult topics
            </span>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {WORLDS.map((world) => {
              const count = CURRICULUM_TOPICS.filter(
                (t) => t.worldOrder === world.worldOrder
              ).length;
              return (
                <Link
                  key={world.id}
                  href={`/topics#world-${world.id}`}
                  className="group rounded-xl border border-slate-200 p-4 transition hover:border-brand-400 hover:shadow-md dark:border-slate-800 dark:hover:border-brand-500"
                >
                  <div
                    className={`h-1.5 w-14 rounded-full bg-gradient-to-r ${world.accentClass}`}
                  />
                  <h3 className="mt-3 font-bold text-slate-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                    World {world.worldOrder}: {world.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {count} topics · {world.subtitle}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <OnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onSelect={async (exp) => {
          await completeOnboarding(exp);
          router.push("/topics");
        }}
      />
    </div>
  );
}
