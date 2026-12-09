"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Compass,
  Lock,
  Play,
  RefreshCw,
  Search,
  Star,
  Video,
} from "lucide-react";
import { CURRICULUM_TOPICS, TopicStatusValue, WORLDS } from "@/lib/curriculum";
import { useProgress } from "@/components/providers/ProgressProvider";
import { OnboardingModal } from "@/components/onboarding/OnboardingModal";
import { getLastVisitedTopic } from "@/lib/lesson-resume";

const STATUS_META: Record<
  TopicStatusValue,
  {
    symbol: string;
    label: string;
    icon: typeof Lock;
    cardClass: string;
    badgeClass: string;
  }
> = {
  LOCKED: {
    symbol: "🔒",
    label: "Locked",
    icon: Lock,
    cardClass:
      "border-slate-200 bg-slate-100/80 opacity-80 dark:border-slate-800 dark:bg-slate-900/60",
    badgeClass:
      "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  UNLOCKED: {
    symbol: "▶️",
    label: "Unlocked",
    icon: Play,
    cardClass:
      "border-brand-300 bg-white shadow-sm hover:border-brand-500 hover:shadow-md dark:border-brand-700 dark:bg-slate-900",
    badgeClass:
      "bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-200",
  },
  IN_PROGRESS: {
    symbol: "🔄",
    label: "In progress",
    icon: RefreshCw,
    cardClass:
      "border-sky-400 bg-sky-50/40 shadow-sm hover:border-sky-500 hover:shadow-md dark:border-sky-700 dark:bg-sky-950/30",
    badgeClass:
      "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  },
  COMPLETED: {
    symbol: "✅",
    label: "Completed",
    icon: CheckCircle2,
    cardClass:
      "border-teal-400 bg-teal-50/40 shadow-sm hover:border-teal-500 hover:shadow-md dark:border-teal-700 dark:bg-teal-950/30",
    badgeClass:
      "bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-200",
  },
  MASTERED: {
    symbol: "⭐",
    label: "Mastered",
    icon: Star,
    cardClass:
      "border-amber-400 bg-amber-50/50 shadow-sm hover:border-amber-500 hover:shadow-md dark:border-amber-600 dark:bg-amber-950/30",
    badgeClass:
      "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  },
};

export function TopicMap() {
  const {
    topicProgress,
    overallPercent,
    completedTopicsCount,
    totalTopicsCount,
    onboardingCompleted,
    completeOnboarding,
    isGuest,
    isLoading,
  } = useProgress();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TopicStatusValue | "ALL">(
    "ALL"
  );
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const progressMap = useMemo(
    () => new Map(topicProgress.map((tp) => [tp.slug, tp])),
    [topicProgress]
  );

  const resumeTopic = useMemo(() => {
    const lastSlug = getLastVisitedTopic();
    if (lastSlug) {
      const last = topicProgress.find(
        (t) => t.slug === lastSlug && t.status !== "LOCKED"
      );
      if (last) return last;
    }
    const inProgress = topicProgress.find((t) => t.status === "IN_PROGRESS");
    if (inProgress) return inProgress;
    const unlocked = topicProgress.find((t) => t.status === "UNLOCKED");
    return unlocked ?? topicProgress[0];
  }, [topicProgress]);

  const filteredByWorld = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORLDS.map((world) => {
      const topics = CURRICULUM_TOPICS.filter(
        (t) => t.worldOrder === world.worldOrder
      ).map((t) => {
        const prog = progressMap.get(t.slug);
        const status: TopicStatusValue =
          prog?.status ?? (t.order === 1 ? "UNLOCKED" : "LOCKED");
        return {
          ...t,
          status,
          percent: prog?.percent ?? 0,
          currentLevel: prog?.currentLevel ?? 1,
        };
      });

      const visibleTopics = topics.filter((t) => {
        const matchesQuery =
          !q ||
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q);
        const matchesStatus =
          statusFilter === "ALL" || t.status === statusFilter;
        return matchesQuery && matchesStatus;
      });

      const completedInWorld = topics.filter(
        (t) => t.status === "COMPLETED" || t.status === "MASTERED"
      ).length;

      return {
        world,
        totalInWorld: topics.length,
        completedInWorld,
        topics: visibleTopics,
      };
    }).filter((group) => group.topics.length > 0);
  }, [progressMap, query, statusFilter]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Header Summary Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Python Adventure Map
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Follow the connected path through 7 worlds. Topics marked with{" "}
              <span className="font-semibold text-amber-700 dark:text-amber-300">
                AI Video
              </span>{" "}
              include an explainer video before the games.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!onboardingCompleted && (
              <button
                type="button"
                onClick={() => setOnboardingOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-300 bg-brand-50 px-3.5 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100 dark:border-brand-700 dark:bg-brand-950/60 dark:text-brand-200"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                Personalize Start
              </button>
            )}
            {resumeTopic && (
              <Link
                href={`/topics/${resumeTopic.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Resume: {resumeTopic.title}
              </Link>
            )}
          </div>
        </div>

        {/* Course Progress Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span>
              Course Mastery: {completedTopicsCount} of {totalTopicsCount} topics completed
            </span>
            <span>{overallPercent}%</span>
          </div>
          <div
            className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
            role="progressbar"
            aria-valuenow={overallPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall course progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 via-sky-500 to-teal-500 transition-all duration-500"
              style={{ width: `${Math.max(3, overallPercent)}%` }}
            />
          </div>
        </div>

        {isGuest && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-amber-300 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200">
            <span>
              Playing in Guest Mode — your progress is saved in this browser.
            </span>
            <Link
              href="/auth/signin"
              className="font-semibold underline hover:text-amber-700 dark:hover:text-amber-100"
            >
              Sign in to sync across devices →
            </Link>
          </div>
        )}
      </div>

      {/* Filters & Search */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics (e.g. loops, lambda)..."
            aria-label="Search topics"
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by topic status">
          {(
            [
              ["ALL", "All"],
              ["UNLOCKED", "Unlocked"],
              ["IN_PROGRESS", "In progress"],
              ["COMPLETED", "Completed"],
              ["LOCKED", "Locked"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setStatusFilter(val)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === val
                  ? "bg-brand-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {lockedNotice && (
        <div
          role="status"
          className="mt-4 flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm text-brand-900 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-200"
        >
          <span>{lockedNotice}</span>
          <button
            type="button"
            onClick={() => setLockedNotice(null)}
            className="ml-3 text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {isLoading ? (
        <div className="mt-8 space-y-6">
          {[1, 2].map((w) => (
            <div
              key={w}
              className="h-52 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/60"
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {filteredByWorld.map(({ world, totalInWorld, completedInWorld, topics }) => (
            <section
              key={world.id}
              id={`world-${world.id}`}
              aria-labelledby={`heading-${world.id}`}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7"
            >
              <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-block h-3 w-8 rounded-full bg-gradient-to-r ${world.accentClass}`}
                    />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      World {world.worldOrder}
                    </span>
                  </div>
                  <h2
                    id={`heading-${world.id}`}
                    className="mt-1 text-xl font-bold text-slate-900 dark:text-white"
                  >
                    {world.name}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {world.subtitle}
                  </p>
                </div>
                <span className="self-start rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:self-center">
                  {completedInWorld}/{totalInWorld} completed
                </span>
              </div>

              {/* Connected Winding Path of Topic Nodes */}
              <ol className="relative mt-6 space-y-4">
                {topics.map((topic, index) => {
                  const meta = STATUS_META[topic.status];
                  const StatusIcon = meta.icon;
                  const isLocked = topic.status === "LOCKED";
                  const offsetClass =
                    index % 3 === 0
                      ? "md:mr-16"
                      : index % 3 === 1
                        ? "md:mx-8"
                        : "md:ml-16";

                  return (
                    <li key={topic.slug} className={`relative ${offsetClass}`}>
                      {index < topics.length - 1 && (
                        <div
                          aria-hidden="true"
                          className="absolute left-7 top-full z-0 h-4 w-0.5 bg-slate-300 dark:bg-slate-700"
                        />
                      )}

                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.2) }}
                      >
                        {isLocked ? (
                          <button
                            type="button"
                            onClick={() => {
                              const prev = CURRICULUM_TOPICS.find(
                                (t) => t.order === topic.order - 1
                              );
                              setLockedNotice(
                                prev
                                  ? `Complete "${prev.title}" (or take the "Personalize Start" quiz) to unlock "${topic.title}".`
                                  : `Unlock earlier topics to reach "${topic.title}".`
                              );
                            }}
                            className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition ${meta.cardClass}`}
                          >
                            <NodeContent topic={topic} meta={meta} StatusIcon={StatusIcon} />
                          </button>
                        ) : (
                          <Link
                            href={`/topics/${topic.slug}`}
                            className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 transition ${meta.cardClass}`}
                          >
                            <NodeContent topic={topic} meta={meta} StatusIcon={StatusIcon} />
                          </Link>
                        )}
                      </motion.div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}

      <OnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onSelect={completeOnboarding}
      />
    </div>
  );
}

function NodeContent({
  topic,
  meta,
  StatusIcon,
}: {
  topic: {
    order: number;
    title: string;
    description: string;
    isDifficult: boolean;
    estimatedMin: number;
    xpReward: number;
    status: TopicStatusValue;
    percent: number;
  };
  meta: (typeof STATUS_META)[TopicStatusValue];
  StatusIcon: typeof Lock;
}) {
  return (
    <>
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${meta.badgeClass}`}
          aria-hidden="true"
        >
          <StatusIcon className="h-5 w-5" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              #{topic.order}
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {topic.title}
            </h3>
            {topic.isDifficult && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                <Video className="h-3 w-3" aria-hidden="true" />
                AI Video
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
            {topic.description}
          </p>
          {topic.status === "IN_PROGRESS" && (
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 w-32 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-sky-500"
                  style={{ width: `${Math.max(10, topic.percent)}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                {topic.percent}%
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1 text-right">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${meta.badgeClass}`}
        >
          <span aria-hidden="true">{meta.symbol}</span>
          {meta.label}
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          ~{topic.estimatedMin}m · +{topic.xpReward} XP
        </span>
      </div>
    </>
  );
}
