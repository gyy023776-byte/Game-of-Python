"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Save, Trash2, Video } from "lucide-react";

interface CmsLevel {
  id: string;
  levelNumber: number;
  title: string;
  prompt: string;
  gameType: string;
  difficulty: number;
  starterCode: string | null;
  solutionCode: string | null;
  config: Record<string, unknown>;
  hints: string[];
  xpReward: number;
}

interface CmsTopic {
  id: string;
  slug: string;
  title: string;
  world: string;
  isDifficult: boolean;
  lessons: {
    id: string;
    title: string;
    explanation: string;
    levels: CmsLevel[];
  }[];
  video: {
    id: string;
    title: string;
    provider: string;
    embedUrl: string;
    durationSec: number;
    transcript: string;
  } | null;
}

export function AdminContentTab() {
  const [topics, setTopics] = useState<CmsTopic[]>([]);
  const [selectedSlug, setSelectedSlug] = useState("hello-world-print");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonExplanation, setLessonExplanation] = useState("");

  const [videoTitle, setVideoTitle] = useState("");
  const [videoProvider, setVideoProvider] = useState("youtube");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoTranscript, setVideoTranscript] = useState("");

  const [editingLevelId, setEditingLevelId] = useState<string | undefined>(undefined);
  const [levelNumber, setLevelNumber] = useState(1);
  const [levelTitle, setLevelTitle] = useState("");
  const [levelPrompt, setLevelPrompt] = useState("");
  const [levelGameType, setLevelGameType] = useState("CODE_CHALLENGE");
  const [levelStarter, setLevelStarter] = useState("");
  const [levelSolution, setLevelSolution] = useState("");
  const [levelConfigJson, setLevelConfigJson] = useState('{"testCases": []}');
  const [levelHintsText, setLevelHintsText] = useState(
    "Hint 1\nHint 2\nHint 3"
  );
  const [levelXp, setLevelXp] = useState(15);

  const loadContent = useCallback(async () => {
    const res = await fetch("/api/admin/content", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setTopics(data.topics ?? []);
    }
  }, []);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  const activeTopic = topics.find((t) => t.slug === selectedSlug) ?? topics[0];
  const activeLesson = activeTopic?.lessons?.[0];

  useEffect(() => {
    if (!activeTopic) return;
    setLessonTitle(activeLesson?.title ?? "");
    setLessonExplanation(activeLesson?.explanation ?? "");
    setVideoTitle(activeTopic.video?.title ?? `Visual Guide: ${activeTopic.title}`);
    setVideoProvider(activeTopic.video?.provider ?? "youtube");
    setVideoUrl(activeTopic.video?.embedUrl ?? "");
    setVideoTranscript(activeTopic.video?.transcript ?? "");
    setEditingLevelId(undefined);
    setLevelNumber((activeLesson?.levels?.length ?? 0) + 1);
    setLevelTitle("");
    setLevelPrompt("");
  }, [activeTopic, activeLesson]);

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLesson) return;
    setStatusMsg(null);
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "lesson",
        lessonId: activeLesson.id,
        title: lessonTitle,
        explanation: lessonExplanation,
      }),
    });
    setStatusMsg(res.ok ? "Lesson updated!" : "Failed to save lesson.");
    if (res.ok) await loadContent();
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTopic) return;
    setStatusMsg(null);
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "video",
        topicId: activeTopic.id,
        title: videoTitle,
        provider: videoProvider,
        embedUrl: videoUrl,
        durationSec: 180,
        transcript: videoTranscript,
      }),
    });
    setStatusMsg(res.ok ? "Video saved!" : "Failed to save video (check HTTPS URL).");
    if (res.ok) await loadContent();
  };

  const handleSaveLevel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLesson) return;
    setStatusMsg(null);

    let parsedConfig: Record<string, unknown> = {};
    try {
      parsedConfig = JSON.parse(levelConfigJson);
    } catch {
      setStatusMsg("Config JSON is invalid.");
      return;
    }

    const hints = levelHintsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);

    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "level",
        levelId: editingLevelId,
        lessonId: activeLesson.id,
        levelNumber,
        title: levelTitle,
        prompt: levelPrompt,
        gameType: levelGameType,
        starterCode: levelStarter || null,
        solutionCode: levelSolution || null,
        config: parsedConfig,
        hints: hints.length ? hints : ["Check the prompt carefully."],
        xpReward: levelXp,
      }),
    });
    setStatusMsg(res.ok ? "Level saved!" : "Failed to save level.");
    if (res.ok) await loadContent();
  };

  const handleDeleteLevel = async (id: string) => {
    const res = await fetch("/api/admin/content", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "level", id }),
    });
    if (res.ok) {
      setStatusMsg("Level deleted.");
      await loadContent();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <label htmlFor="cms-topic" className="text-sm font-bold">
            Select Topic:
          </label>
          <select
            id="cms-topic"
            value={activeTopic?.slug ?? selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            {topics.map((t) => (
              <option key={t.slug} value={t.slug}>
                [{t.world}] {t.title} {t.isDifficult ? "⚠️ Video" : ""}
              </option>
            ))}
          </select>
        </div>

        {statusMsg && (
          <span role="status" className="text-xs font-semibold text-brand-600 dark:text-brand-400">
            {statusMsg}
          </span>
        )}
      </div>

      {activeLesson && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Edit Lesson */}
          <form
            onSubmit={handleSaveLesson}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-base font-bold">Lesson Explanation</h2>
            <input
              type="text"
              value={lessonTitle}
              onChange={(e) => setLessonTitle(e.target.value)}
              placeholder="Lesson title"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <textarea
              rows={4}
              value={lessonExplanation}
              onChange={(e) => setLessonExplanation(e.target.value)}
              placeholder="Short beginner explanation (<150 words)"
              className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Save Lesson
            </button>
          </form>

          {/* Edit Video URL (especially for difficult topics) */}
          <form
            onSubmit={handleSaveVideo}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Video className="h-4 w-4 text-amber-500" aria-hidden="true" />
              Explainer Video URL
            </h2>
            <div className="grid gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="Video title"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-950"
              />
              <select
                value={videoProvider}
                onChange={(e) => setVideoProvider(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="youtube">YouTube</option>
                <option value="vimeo">Vimeo</option>
                <option value="cloudflare">Cloudflare</option>
              </select>
            </div>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/embed/..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <textarea
              rows={2}
              value={videoTranscript}
              onChange={(e) => setVideoTranscript(e.target.value)}
              placeholder="Transcript / script..."
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Save Video
            </button>
          </form>
        </div>
      )}

      {/* Existing Levels & Editor */}
      {activeLesson && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">
                Levels ({activeLesson.levels.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingLevelId(undefined);
                  setLevelNumber(activeLesson.levels.length + 1);
                  setLevelTitle("");
                  setLevelPrompt("");
                  setLevelStarter("");
                  setLevelSolution("");
                  setLevelConfigJson('{"testCases": []}');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> New Level
              </button>
            </div>

            {activeLesson.levels.map((lvl) => (
              <div
                key={lvl.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() => {
                    setEditingLevelId(lvl.id);
                    setLevelNumber(lvl.levelNumber);
                    setLevelTitle(lvl.title);
                    setLevelPrompt(lvl.prompt);
                    setLevelGameType(lvl.gameType);
                    setLevelStarter(lvl.starterCode ?? "");
                    setLevelSolution(lvl.solutionCode ?? "");
                    setLevelConfigJson(JSON.stringify(lvl.config, null, 2));
                    setLevelHintsText(
                      Array.isArray(lvl.hints) ? lvl.hints.join("\n") : ""
                    );
                    setLevelXp(lvl.xpReward);
                  }}
                  className="text-left"
                >
                  <p className="font-bold">
                    Lv.{lvl.levelNumber}: {lvl.title}
                  </p>
                  <p className="text-slate-500">
                    {lvl.gameType} · +{lvl.xpReward} XP
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteLevel(lvl.id)}
                  aria-label={`Delete level ${lvl.levelNumber}`}
                  className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSaveLevel}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7"
          >
            <h3 className="text-sm font-bold">
              {editingLevelId ? `Edit Level ${levelNumber}` : "Create New Level"}
            </h3>

            <div className="grid gap-2 sm:grid-cols-3">
              <input
                type="number"
                min={1}
                value={levelNumber}
                onChange={(e) => setLevelNumber(Number(e.target.value))}
                placeholder="Level #"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <select
                value={levelGameType}
                onChange={(e) => setLevelGameType(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="DRAG_DROP">DRAG_DROP</option>
                <option value="FILL_BLANK">FILL_BLANK</option>
                <option value="BUG_HUNTER">BUG_HUNTER</option>
                <option value="OUTPUT_PREDICTOR">OUTPUT_PREDICTOR</option>
                <option value="CODE_CHALLENGE">CODE_CHALLENGE</option>
                <option value="MINI_ADVENTURE">MINI_ADVENTURE</option>
              </select>
              <input
                type="number"
                min={5}
                value={levelXp}
                onChange={(e) => setLevelXp(Number(e.target.value))}
                placeholder="XP"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <input
              type="text"
              required
              value={levelTitle}
              onChange={(e) => setLevelTitle(e.target.value)}
              placeholder="Level title"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />

            <textarea
              rows={2}
              required
              value={levelPrompt}
              onChange={(e) => setLevelPrompt(e.target.value)}
              placeholder="Level prompt..."
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            />

            <div className="grid gap-2 sm:grid-cols-2">
              <textarea
                rows={3}
                value={levelStarter}
                onChange={(e) => setLevelStarter(e.target.value)}
                placeholder="Starter code (optional)"
                className="w-full rounded-xl border border-slate-300 bg-white p-2.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <textarea
                rows={3}
                value={levelSolution}
                onChange={(e) => setLevelSolution(e.target.value)}
                placeholder="Solution code (optional)"
                className="w-full rounded-xl border border-slate-300 bg-white p-2.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <textarea
              rows={3}
              value={levelConfigJson}
              onChange={(e) => setLevelConfigJson(e.target.value)}
              placeholder='Config JSON (e.g. {"testCases": [...]})'
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
            />

            <textarea
              rows={3}
              value={levelHintsText}
              onChange={(e) => setLevelHintsText(e.target.value)}
              placeholder="Up to 3 hints (one per line)"
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            />

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Save Level
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
