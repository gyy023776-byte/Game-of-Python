"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Sparkles, Video } from "lucide-react";
import { CURRICULUM_TOPICS } from "@/lib/curriculum";
import { getSampleLessonBySlug, LevelConfigSpec } from "@/lib/sample-lessons";
import {
  VideoScriptSection,
  formatVideoTranscript,
  getVideoScriptBySlug,
} from "@/lib/video-scripts";
import { useProgress } from "@/components/providers/ProgressProvider";
import { LessonRunner, RunnerLevel } from "@/components/games/LessonRunner";
import { FloatingFeedbackButton } from "@/components/feedback/FloatingFeedbackButton";
import { ExplainerVideoPlayer } from "@/components/video/ExplainerVideoPlayer";

interface TopicApiResponse {
  topic?: {
    title: string;
    world: string;
    description: string;
    isDifficult: boolean;
    xpReward: number;
    lessons?: {
      id: string;
      title: string;
      explanation: string;
      levels: {
        id?: string;
        levelNumber: number;
        title: string;
        prompt: string;
        gameType: RunnerLevel["gameType"];
        difficulty: number;
        starterCode?: string | null;
        solutionCode?: string | null;
        config: LevelConfigSpec;
        hints: [string, string, string] | string[];
        xpReward: number;
      }[];
    }[];
    video?: {
      title: string;
      provider: string;
      embedUrl: string;
      durationSec: number;
      transcript: string;
      script?: VideoScriptSection[] | null;
    } | null;
  };
}

export default function TopicDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const topicDef = CURRICULUM_TOPICS.find((t) => t.slug === slug);
  const nextTopicDef = topicDef
    ? CURRICULUM_TOPICS.find((t) => t.order === topicDef.order + 1)
    : undefined;

  const { topicProgress, recordTopicCheckpoint } = useProgress();
  const currentProgress = topicProgress.find((t) => t.slug === slug);

  const [detail, setDetail] = useState<TopicApiResponse["topic"] | null>(null);
  const [saving, setSaving] = useState(false);
  const [showVideoStage, setShowVideoStage] = useState<boolean>(
    Boolean(topicDef?.isDifficult)
  );

  useEffect(() => {
    if (!topicDef?.isDifficult) {
      setShowVideoStage(false);
      return;
    }
    try {
      const dismissed = JSON.parse(
        window.localStorage.getItem("gop_video_dismissed_v1") ?? "[]"
      ) as string[];
      setShowVideoStage(!dismissed.includes(slug));
    } catch {
      setShowVideoStage(true);
    }
  }, [slug, topicDef?.isDifficult]);

  useEffect(() => {
    let active = true;
    fetch(`/api/topics/${slug}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: TopicApiResponse | null) => {
        if (active && data?.topic) setDetail(data.topic);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [slug]);

  if (!topicDef) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Topic not found
        </h1>
        <Link
          href="/topics"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Topic Map
        </Link>
      </div>
    );
  }

  const dbLesson = detail?.lessons?.[0];
  const sampleFallback = getSampleLessonBySlug(slug);
  const fallbackScript = topicDef.isDifficult
    ? getVideoScriptBySlug(slug)
    : undefined;

  const videoData = topicDef.isDifficult
    ? detail?.video ??
      (fallbackScript
        ? {
            title: fallbackScript.title,
            provider: fallbackScript.provider,
            embedUrl: fallbackScript.embedUrl,
            durationSec: fallbackScript.durationSec,
            transcript: formatVideoTranscript(fallbackScript),
            script: fallbackScript.sections,
          }
        : null)
    : null;

  const levels: RunnerLevel[] =
    dbLesson && dbLesson.levels.length > 0
      ? dbLesson.levels.map((l) => ({
          id: l.id,
          levelNumber: l.levelNumber,
          title: l.title,
          prompt: l.prompt,
          gameType: l.gameType,
          difficulty: l.difficulty,
          starterCode: l.starterCode ?? undefined,
          solutionCode: l.solutionCode ?? undefined,
          config: l.config,
          hints: [
            l.hints[0] ?? "Read the prompt carefully.",
            l.hints[1] ?? "Check Python syntax and indentation.",
            l.hints[2] ?? "Try revealing the solution if you are stuck.",
          ],
          xpReward: l.xpReward,
        }))
      : sampleFallback?.levels ?? [];

  const explanation =
    dbLesson?.explanation ??
    sampleFallback?.explanation ??
    `${topicDef.description} Interactive mini-games for this topic can be authored via prisma/seed.ts or the /admin Content CMS.`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        href="/topics"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Topic Map
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              World {topicDef.worldOrder} · {topicDef.world}
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {topicDef.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {topicDef.isDifficult && videoData && (
              <button
                type="button"
                onClick={() => setShowVideoStage((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-200 dark:bg-amber-950 dark:text-amber-200"
              >
                <Video className="h-3.5 w-3.5" aria-hidden="true" />
                {showVideoStage ? "Hide Explainer Video" : "Watch Explainer Video"}
              </button>
            )}
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {currentProgress?.status ?? "UNLOCKED"} ({currentProgress?.percent ?? 0}%)
            </span>
          </div>
        </div>

        {/* Difficult Topic Explainer Video Stage (Before Mini-Games, with Skip) */}
        {topicDef.isDifficult && videoData && showVideoStage ? (
          <div className="mt-6">
            <ExplainerVideoPlayer
              topicSlug={slug}
              title={videoData.title}
              provider={videoData.provider}
              embedUrl={videoData.embedUrl}
              durationSec={videoData.durationSec}
              transcript={videoData.transcript}
              sections={
                Array.isArray(videoData.script) && videoData.script.length > 0
                  ? videoData.script
                  : fallbackScript?.sections ?? []
              }
              onContinueToGame={() => {
                setShowVideoStage(false);
                try {
                  const prev = JSON.parse(
                    window.localStorage.getItem("gop_video_dismissed_v1") ?? "[]"
                  ) as string[];
                  if (!prev.includes(slug)) {
                    window.localStorage.setItem(
                      "gop_video_dismissed_v1",
                      JSON.stringify([...prev, slug])
                    );
                  }
                } catch {
                  // Ignore
                }
              }}
            />
          </div>
        ) : (
          <div className="mt-6">
            {levels.length > 0 ? (
              <LessonRunner
                topicSlug={slug}
                topicTitle={topicDef.title}
                topicXpReward={topicDef.xpReward}
                explanation={explanation}
                levels={levels}
                initialLevelNumber={currentProgress?.currentLevel ?? 1}
                nextTopic={
                  nextTopicDef
                    ? { slug: nextTopicDef.slug, title: nextTopicDef.title }
                    : undefined
                }
              />
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {explanation}
                  </p>
                </div>
                <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-5 dark:border-brand-800 dark:bg-brand-950/30">
                  <p className="flex items-center gap-2 text-sm font-bold text-brand-900 dark:text-brand-200">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Practice Checkpoint Ready
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    You can mark this topic checkpoint complete (or author custom mini-games anytime via /admin Content CMS).
                  </p>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={async () => {
                      setSaving(true);
                      try {
                        await recordTopicCheckpoint({
                          topicSlug: slug,
                          percent: 100,
                          currentLevel: 1,
                          xpDelta: topicDef.xpReward,
                          completed: true,
                          passedAttempt: true,
                        });
                      } finally {
                        setSaving(false);
                      }
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Complete Checkpoint (+{topicDef.xpReward} XP)
                  </button>
                </div>
                <FloatingFeedbackButton
                  topicSlug={slug}
                  topicTitle={topicDef.title}
                  levelNumber={1}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
