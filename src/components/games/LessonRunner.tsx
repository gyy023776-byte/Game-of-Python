"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { SampleLevelSpec } from "@/lib/sample-lessons";
import { useProgress } from "@/components/providers/ProgressProvider";
import { celebrateSuccess, playTryAgainTone } from "@/lib/sound";
import {
  SavedTopicSession,
  loadTopicSession,
  saveTopicSession,
  setLastVisitedTopic,
} from "@/lib/lesson-resume";
import { DragDropGame } from "./DragDropGame";
import { FillBlankGame } from "./FillBlankGame";
import { OutputPredictorGame } from "./OutputPredictorGame";
import { CodeChallengeGame } from "./CodeChallengeGame";
import { FloatingFeedbackButton } from "@/components/feedback/FloatingFeedbackButton";

export interface RunnerLevel extends SampleLevelSpec {
  id?: string;
}

interface LessonRunnerProps {
  topicSlug: string;
  topicTitle: string;
  topicXpReward: number;
  explanation: string;
  levels: RunnerLevel[];
  initialLevelNumber?: number;
  nextTopic?: { slug: string; title: string };
}

export function LessonRunner({
  topicSlug,
  topicTitle,
  topicXpReward,
  explanation,
  levels,
  initialLevelNumber = 1,
  nextTopic,
}: LessonRunnerProps) {
  const { isGuest, isLoading, soundEnabled, recordTopicCheckpoint, refreshProgress } =
    useProgress();

  const startIndex = Math.max(
    0,
    Math.min(levels.length - 1, initialLevelNumber - 1)
  );
  const [levelIdx, setLevelIdx] = useState(startIndex);
  const [passedLevels, setPassedLevels] = useState<Set<number>>(() => new Set());
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [savedSession, setSavedSession] = useState<SavedTopicSession | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [solutionInject, setSolutionInject] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    passed: boolean;
    message: string;
    detail?: string;
    xpAwarded?: number;
  } | null>(null);
  const [topicCompletedBanner, setTopicCompletedBanner] = useState(false);
  const [lastSubmittedCode, setLastSubmittedCode] = useState<string>("");

  useEffect(() => {
    setLastVisitedTopic(topicSlug);
    const local = loadTopicSession(topicSlug);
    setSavedSession(local);
    if (local) {
      const restoredIdx = Math.max(
        0,
        Math.min(levels.length - 1, (local.activeLevelNumber ?? 1) - 1)
      );
      setLevelIdx(restoredIdx);
      setPassedLevels(new Set(local.passedLevels ?? []));
      const restoredLevelNum = levels[restoredIdx]?.levelNumber ?? 1;
      setHintsRevealed(local.hintsByLevel?.[restoredLevelNum] ?? 0);
      if ((local.passedLevels?.length ?? 0) >= levels.length) {
        setTopicCompletedBanner(true);
      }
      setHydrated(true);
    } else if (!isLoading) {
      setLevelIdx(startIndex);
      setHydrated(true);
    }
  }, [topicSlug, levels, isLoading, startIndex]);

  useEffect(() => {
    if (hydrated || isLoading || savedSession) return;
    setLevelIdx(startIndex);
    setHydrated(true);
  }, [hydrated, isLoading, savedSession, startIndex]);

  const activeLevel = levels[levelIdx];
  const isHintFreeTopic = topicSlug === "hello-world-print";

  const earnedXpEstimate = useMemo(() => {
    if (!activeLevel) return 15;
    const penalty = isHintFreeTopic ? 0 : hintsRevealed * 3;
    return Math.max(5, activeLevel.xpReward - penalty);
  }, [activeLevel, hintsRevealed, isHintFreeTopic]);

  if (!activeLevel) {
    return null;
  }

  const goToLevel = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(levels.length - 1, nextIdx));
    const targetLevelNum = levels[clamped]?.levelNumber ?? 1;
    setLevelIdx(clamped);
    setHintsRevealed(savedSession?.hintsByLevel?.[targetLevelNum] ?? 0);
    setShowSolution(false);
    setSolutionInject(null);
    setFeedback(null);

    saveTopicSession(topicSlug, (prev) => {
      const updated = { ...prev, activeLevelNumber: targetLevelNum };
      setSavedSession(updated);
      return updated;
    });
  };

  const handleAttemptResult = async ({
    passed,
    submittedCode,
    feedback: fbMsg,
    errorDetail,
  }: {
    passed: boolean;
    submittedCode: string;
    feedback: string;
    errorDetail?: string;
  }) => {
    const xpAwarded = passed ? earnedXpEstimate : 0;
    setLastSubmittedCode(submittedCode);

    if (passed) {
      celebrateSuccess(soundEnabled);
    } else {
      playTryAgainTone(soundEnabled);
    }

    const nextPassed = new Set(passedLevels);
    if (passed) nextPassed.add(activeLevel.levelNumber);
    setPassedLevels(nextPassed);

    saveTopicSession(topicSlug, (prev) => {
      const updated: SavedTopicSession = {
        ...prev,
        activeLevelNumber: activeLevel.levelNumber,
        passedLevels: Array.from(nextPassed),
        hintsByLevel: {
          ...prev.hintsByLevel,
          [activeLevel.levelNumber]: hintsRevealed,
        },
        draftCodeByLevel:
          activeLevel.gameType === "CODE_CHALLENGE" ||
          activeLevel.gameType === "BUG_HUNTER" ||
          activeLevel.gameType === "MINI_ADVENTURE"
            ? { ...prev.draftCodeByLevel, [activeLevel.levelNumber]: submittedCode }
            : prev.draftCodeByLevel,
      };
      setSavedSession(updated);
      return updated;
    });

    const allDone = nextPassed.size >= levels.length;
    if (allDone && passed) {
      setTopicCompletedBanner(true);
    }

    setFeedback({
      passed,
      message: fbMsg,
      detail: errorDetail,
      xpAwarded,
    });

    // Save attempt to DB (authenticated) or localStorage (guest)
    if (!isGuest && activeLevel.id) {
      try {
        await fetch("/api/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            levelId: activeLevel.id,
            topicSlug,
            submittedCode,
            passed,
            hintsUsed: hintsRevealed,
            durationSec: 25,
            errorMessage: passed ? undefined : fbMsg,
          }),
        });
        await refreshProgress();
      } catch (err) {
        console.error("Attempt save error:", err);
      }
    } else {
      const percent = Math.round((nextPassed.size / levels.length) * 100);
      await recordTopicCheckpoint({
        topicSlug,
        percent: allDone ? 100 : Math.max(25, percent),
        currentLevel: Math.min(levels.length, activeLevel.levelNumber + (passed ? 1 : 0)),
        xpDelta: passed ? xpAwarded + (allDone ? topicXpReward : 0) : 0,
        completed: allDone,
        passedAttempt: passed,
      });
    }
  };

  const hasNextLevel = levelIdx < levels.length - 1;

  return (
    <div className="space-y-6">
      {/* Short Explanation Card (< 150 words) */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Learn (Quick Guide)
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-base">
          {explanation}
        </p>
      </div>

      {/* Level Stepper */}
      <div
        className="flex flex-wrap items-center justify-between gap-3"
        aria-label="Lesson levels"
      >
        <div className="flex flex-wrap items-center gap-2">
          {levels.map((lvl, idx) => {
            const isCurrent = idx === levelIdx;
            const isDone = passedLevels.has(lvl.levelNumber);
            return (
              <button
                key={lvl.levelNumber}
                type="button"
                onClick={() => goToLevel(idx)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  isCurrent
                    ? "border-brand-600 bg-brand-600 text-white"
                    : isDone
                      ? "border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {isDone && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                Lv.{lvl.levelNumber}
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          +{earnedXpEstimate} XP
        </span>
      </div>

      {/* Active Mini-Game Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950/60 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Level {activeLevel.levelNumber}: {activeLevel.title}
          </h3>
          <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {activeLevel.gameType.replace("_", " ")}
          </span>
        </div>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {activeLevel.prompt}
        </p>

        <div className="mt-5">
          {activeLevel.gameType === "DRAG_DROP" && (
            <DragDropGame
              lines={activeLevel.config.lines ?? []}
              correctOrder={activeLevel.config.correctOrder ?? []}
              initialOrder={savedSession?.draftOrderByLevel?.[activeLevel.levelNumber]}
              onOrderChange={(order) =>
                saveTopicSession(topicSlug, (prev) => {
                  const updated = {
                    ...prev,
                    draftOrderByLevel: {
                      ...prev.draftOrderByLevel,
                      [activeLevel.levelNumber]: order,
                    },
                  };
                  setSavedSession(updated);
                  return updated;
                })
              }
              onSubmit={handleAttemptResult}
            />
          )}

          {activeLevel.gameType === "OUTPUT_PREDICTOR" && (
            <OutputPredictorGame
              code={activeLevel.starterCode ?? ""}
              options={activeLevel.config.options ?? []}
              correctAnswer={activeLevel.config.correctAnswer ?? ""}
              onSubmit={handleAttemptResult}
            />
          )}

          {activeLevel.gameType === "FILL_BLANK" && (
            <FillBlankGame
              starterCode={activeLevel.starterCode ?? ""}
              blanks={activeLevel.config.blanks ?? []}
              wordBank={activeLevel.config.wordBank}
              expectedOutput={activeLevel.config.expectedOutput}
              initialAnswers={savedSession?.draftBlanksByLevel?.[activeLevel.levelNumber]}
              onAnswersChange={(answers) =>
                saveTopicSession(topicSlug, (prev) => {
                  const updated = {
                    ...prev,
                    draftBlanksByLevel: {
                      ...prev.draftBlanksByLevel,
                      [activeLevel.levelNumber]: answers,
                    },
                  };
                  setSavedSession(updated);
                  return updated;
                })
              }
              onSubmit={handleAttemptResult}
            />
          )}

          {(activeLevel.gameType === "CODE_CHALLENGE" ||
            activeLevel.gameType === "BUG_HUNTER" ||
            activeLevel.gameType === "MINI_ADVENTURE") && (
            <CodeChallengeGame
              starterCode={activeLevel.starterCode ?? ""}
              initialCode={savedSession?.draftCodeByLevel?.[activeLevel.levelNumber]}
              testCases={activeLevel.config.testCases ?? []}
              adventureTheme={activeLevel.config.adventureTheme}
              adventureGoal={activeLevel.config.adventureGoal}
              externalCodeOverride={solutionInject}
              onCodeChange={(nextCode) =>
                saveTopicSession(topicSlug, (prev) => {
                  const updated = {
                    ...prev,
                    draftCodeByLevel: {
                      ...prev.draftCodeByLevel,
                      [activeLevel.levelNumber]: nextCode,
                    },
                  };
                  setSavedSession(updated);
                  return updated;
                })
              }
              onSubmit={handleAttemptResult}
            />
          )}
        </div>

        {/* Instant Feedback Banner */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="status"
              className={`mt-5 rounded-xl border p-4 text-sm ${
                feedback.passed
                  ? "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-100"
                  : "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-100"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">
                  {feedback.passed
                    ? `🎉 ${feedback.message} (+${feedback.xpAwarded} XP)`
                    : feedback.message}
                </p>

                {feedback.passed && hasNextLevel && (
                  <button
                    type="button"
                    onClick={() => goToLevel(levelIdx + 1)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Next Level
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
              {feedback.detail && (
                <p className="mt-1 text-xs opacity-90">{feedback.detail}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hints & No-Dead-End Controls */}
        <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={hintsRevealed >= activeLevel.hints.length}
              onClick={() => {
                const nextHints = Math.min(
                  activeLevel.hints.length,
                  hintsRevealed + 1
                );
                setHintsRevealed(nextHints);
                saveTopicSession(topicSlug, (prev) => {
                  const updated = {
                    ...prev,
                    hintsByLevel: {
                      ...prev.hintsByLevel,
                      [activeLevel.levelNumber]: nextHints,
                    },
                  };
                  setSavedSession(updated);
                  return updated;
                });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              {hintsRevealed >= activeLevel.hints.length
                ? "All 3 hints shown"
                : `Show Hint ${hintsRevealed + 1}/3${isHintFreeTopic ? " (Free)" : " (-3 XP)"}`}
            </button>

            <div className="flex items-center gap-2">
              {feedback && !feedback.passed && (
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Try again
                </button>
              )}
              {activeLevel.solutionCode && (
                <button
                  type="button"
                  onClick={() => {
                    setShowSolution((s) => !s);
                    if (
                      activeLevel.gameType === "CODE_CHALLENGE" ||
                      activeLevel.gameType === "BUG_HUNTER" ||
                      activeLevel.gameType === "MINI_ADVENTURE"
                    ) {
                      setSolutionInject(activeLevel.solutionCode ?? null);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  {showSolution ? "Hide Solution" : "Show Solution"}
                </button>
              )}
            </div>
          </div>

          {hintsRevealed > 0 && (
            <ul className="mt-3 space-y-1.5">
              {activeLevel.hints.slice(0, hintsRevealed).map((hint, i) => (
                <li
                  key={i}
                  className="rounded-lg bg-amber-50/70 px-3 py-2 text-xs text-amber-950 dark:bg-amber-950/30 dark:text-amber-200"
                >
                  <strong>Hint {i + 1}:</strong> {hint}
                </li>
              ))}
            </ul>
          )}

          {showSolution && activeLevel.solutionCode && (
            <div className="mt-3 rounded-xl border border-slate-300 bg-slate-950 p-3 text-slate-100 dark:border-slate-700">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Working Solution
              </p>
              <pre className="mt-1 overflow-x-auto font-mono text-xs text-emerald-300">
                {activeLevel.solutionCode}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Topic Completed Banner */}
      {topicCompletedBanner && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-teal-300 bg-teal-50 p-5 dark:border-teal-700 dark:bg-teal-950/50 sm:flex-row sm:items-center"
        >
          <div>
            <h3 className="text-lg font-extrabold text-teal-950 dark:text-teal-100">
              ✅ Topic Completed: {topicTitle}!
            </h3>
            <p className="text-sm text-teal-900 dark:text-teal-200">
              Your progress is saved and the next topic on your adventure map is unlocked.
            </p>
          </div>
          {nextTopic ? (
            <Link
              href={`/topics/${nextTopic.slug}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700"
            >
              Next: {nextTopic.title}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href="/topics"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700"
            >
              Back to Topic Map
            </Link>
          )}
        </motion.div>
      )}

      <FloatingFeedbackButton
        topicSlug={topicSlug}
        topicTitle={topicTitle}
        levelNumber={activeLevel.levelNumber}
        userCode={lastSubmittedCode || activeLevel.starterCode}
      />
    </div>
  );
}
