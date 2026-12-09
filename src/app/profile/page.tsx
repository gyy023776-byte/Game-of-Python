"use client";

import React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Award,
  Clock,
  Flame,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { useProgress } from "@/components/providers/ProgressProvider";
import { WORLDS, xpProgressInCurrentLevel } from "@/lib/curriculum";
import { ProgressRing } from "@/components/profile/ProgressRing";
import { ActivityHeatmap } from "@/components/profile/ActivityHeatmap";
import { WorldCertificateButton } from "@/components/profile/WorldCertificateButton";

export default function ProfilePage() {
  const { data: session } = useSession();
  const {
    isGuest,
    xp,
    currentStreak,
    longestStreak,
    overallPercent,
    completedTopicsCount,
    totalTopicsCount,
    accuracy,
    totalTimeSec,
    topicProgress,
    weakTopics,
    badges,
    activityHeatmap,
  } = useProgress();

  const levelInfo = xpProgressInCurrentLevel(xp);
  const minsSpent = Math.max(0, Math.round(totalTimeSec / 60));

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      {isGuest && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 dark:border-brand-800 dark:bg-brand-950/40 sm:flex-row sm:items-center">
          <div>
            <p className="font-bold text-brand-900 dark:text-brand-100">
              You&apos;re in Guest Mode
            </p>
            <p className="text-sm text-brand-800 dark:text-brand-200">
              Create a free account to back up your {xp} XP, badges, and streaks across devices.
            </p>
          </div>
          <Link
            href="/auth/signin"
            className="shrink-0 rounded-xl bg-brand-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-brand-700"
          >
            Save My Progress
          </Link>
        </div>
      )}

      {/* Overview Header */}
      <section className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:grid-cols-12 md:items-center">
        <div className="flex items-center gap-6 md:col-span-5">
          <ProgressRing percent={overallPercent} />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              {isGuest ? "Guest Adventurer" : session?.user?.name || "Python Learner"}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
              Level {levelInfo.level}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {completedTopicsCount} / {totalTopicsCount} topics completed
            </p>
            <div className="mt-3 w-44">
              <div className="flex justify-between text-xs text-slate-500">
                <span>{xp} XP</span>
                <span>{levelInfo.currentIntoLevel}/100 to next</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-brand-600"
                  style={{ width: `${levelInfo.percent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:col-span-7">
          <StatTile
            icon={Sparkles}
            label="Total XP"
            value={`${xp}`}
            accent="text-brand-600 dark:text-brand-400"
          />
          <StatTile
            icon={Flame}
            label="Streak"
            value={`${currentStreak}d (best ${longestStreak}d)`}
            accent="text-amber-600 dark:text-amber-400"
          />
          <StatTile
            icon={Target}
            label="Accuracy"
            value={`${accuracy}%`}
            accent="text-teal-600 dark:text-teal-400"
          />
          <StatTile
            icon={Clock}
            label="Time Spent"
            value={`${minsSpent}m`}
            accent="text-sky-600 dark:text-sky-400"
          />
        </div>
      </section>

      {/* Weak Topic Recommendation */}
      {weakTopics.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-800 dark:bg-amber-950/30">
          <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
            Recommended Practice
          </div>
          <p className="mt-1 text-sm text-amber-900/90 dark:text-amber-200/90">
            You had a few tricky moments in{" "}
            <Link
              href={`/topics/${weakTopics[0].slug}`}
              className="font-bold underline"
            >
              {weakTopics[0].title}
            </Link>{" "}
            ({weakTopics[0].accuracy}% accuracy). Want to practice it again for extra confidence?
          </p>
        </section>
      )}

      {/* Activity Heatmap & Badge Shelf */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            12-Week Activity Heatmap
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Every mini-game you complete lights up your learning calendar.
          </p>
          <div className="mt-4">
            <ActivityHeatmap days={activityHeatmap} />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Badge Shelf
            </h2>
          </div>
          <div className="mt-4 space-y-2.5">
            {badges.map((badge) => (
              <div
                key={badge.slug}
                className={`flex items-center justify-between rounded-xl border p-3 ${
                  badge.earned
                    ? "border-amber-300 bg-amber-50/50 dark:border-amber-700 dark:bg-amber-950/30"
                    : "border-slate-200 bg-slate-50 opacity-60 dark:border-slate-800 dark:bg-slate-950"
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {badge.name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {badge.description}
                  </p>
                </div>
                <span className="text-xs font-semibold">
                  {badge.earned ? "🏆 Earned" : "Locked"}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Per-World Breakdown */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Progress by World
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WORLDS.map((w) => {
            const worldTopics = topicProgress.filter(
              (t) => t.worldOrder === w.worldOrder
            );
            const done = worldTopics.filter(
              (t) => t.status === "COMPLETED" || t.status === "MASTERED"
            ).length;
            const pct = worldTopics.length
              ? Math.round((done / worldTopics.length) * 100)
              : 0;
            return (
              <div
                key={w.id}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-brand-400 dark:border-slate-800"
              >
                <Link href={`/topics#world-${w.id}`} className="block">
                  <div className="flex items-center justify-between text-sm font-bold text-slate-900 dark:text-white">
                    <span>{w.name}</span>
                    <span>
                      {done}/{worldTopics.length}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${w.accentClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Link>
                {pct === 100 && (
                  <WorldCertificateButton
                    worldName={w.name}
                    learnerName={session?.user?.name || "Python Adventurer"}
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof Sparkles;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
      <Icon className={`h-4 w-4 ${accent}`} aria-hidden="true" />
      <p className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
        {value}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}
