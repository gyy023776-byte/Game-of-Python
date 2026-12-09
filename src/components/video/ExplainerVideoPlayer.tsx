"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FastForward,
  FileText,
  Play,
  SkipForward,
  Subtitles,
  Video,
} from "lucide-react";
import { VideoScriptSection } from "@/lib/video-scripts";
import { useProgress } from "@/components/providers/ProgressProvider";

interface ExplainerVideoPlayerProps {
  topicSlug: string;
  title: string;
  provider: string;
  embedUrl: string;
  durationSec: number;
  transcript: string;
  sections?: VideoScriptSection[];
  onContinueToGame: () => void;
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;
const GUEST_WATCHED_VIDEOS_KEY = "gop_guest_watched_videos_v1";

export function ExplainerVideoPlayer({
  topicSlug,
  title,
  provider,
  embedUrl,
  durationSec,
  transcript,
  sections = [],
  onContinueToGame,
}: ExplainerVideoPlayerProps) {
  const { isGuest, refreshProgress } = useProgress();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const [playerLoaded, setPlayerLoaded] = useState(false);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [activeCaptionIdx, setActiveCaptionIdx] = useState(0);
  const [transcriptOpen, setTranscriptOpen] = useState(true);
  const [watched, setWatched] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      const saved = JSON.parse(
        window.localStorage.getItem(GUEST_WATCHED_VIDEOS_KEY) ?? "[]"
      ) as string[];
      return saved.includes(topicSlug);
    } catch {
      return false;
    }
  });
  const [saving, setSaving] = useState(false);

  const resolvedEmbedUrl = useMemo(() => {
    try {
      const url = new URL(embedUrl);
      if (provider === "youtube") {
        url.searchParams.set("enablejsapi", "1");
        url.searchParams.set("rel", "0");
        if (captionsEnabled) {
          url.searchParams.set("cc_load_policy", "1");
        }
      }
      return url.toString();
    } catch {
      return embedUrl;
    }
  }, [embedUrl, provider, captionsEnabled]);

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (iframeRef.current?.contentWindow && provider === "youtube") {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({
          event: "command",
          func: "setPlaybackRate",
          args: [speed],
        }),
        "*"
      );
    }
  };

  const recordWatchState = async (isWatched: boolean, isSkipped: boolean) => {
    setSaving(true);
    try {
      if (typeof window !== "undefined" && isWatched) {
        try {
          const prev = JSON.parse(
            window.localStorage.getItem(GUEST_WATCHED_VIDEOS_KEY) ?? "[]"
          ) as string[];
          if (!prev.includes(topicSlug)) {
            window.localStorage.setItem(
              GUEST_WATCHED_VIDEOS_KEY,
              JSON.stringify([...prev, topicSlug])
            );
          }
        } catch {
          // Ignore
        }
      }

      if (isWatched) {
        setWatched(true);
      }

      if (!isGuest) {
        await fetch("/api/videos/watch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topicSlug,
            watched: isWatched,
            skipped: isSkipped,
            watchedSec: isWatched ? durationSec : 0,
          }),
        });
        await refreshProgress();
      }
    } finally {
      setSaving(false);
    }
  };

  const durationMin = Math.max(1, Math.round(durationSec / 60));

  return (
    <div className="space-y-5 rounded-2xl border border-amber-200 bg-amber-50/40 p-5 dark:border-amber-800 dark:bg-amber-950/20 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            <Video className="h-3.5 w-3.5" aria-hidden="true" />
            AI Visual Explainer · ~{durationMin} min
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            {title}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Recommended before the mini-games for this tricky topic. Watch at your pace or skip anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={async () => {
            if (!watched) await recordWatchState(false, true);
            onContinueToGame();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          Skip to Mini-Games
        </button>
      </div>

      {/* Lazy-Loaded Video Frame */}
      <div className="overflow-hidden rounded-2xl border border-slate-300 bg-slate-950 dark:border-slate-700">
        {!playerLoaded ? (
          <div className="flex aspect-video flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-center text-white">
            <button
              type="button"
              onClick={() => setPlayerLoaded(true)}
              aria-label={`Load and play ${title}`}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg transition hover:scale-105 hover:bg-brand-500"
            >
              <Play className="ml-1 h-7 w-7" aria-hidden="true" />
            </button>
            <p className="mt-4 text-sm font-bold">{title}</p>
            <p className="mt-1 text-xs text-slate-300">
              Click to lazy-load video player ({durationMin} min · captions &amp; speed controls included)
            </p>
          </div>
        ) : (
          <div className="aspect-video w-full">
            <iframe
              ref={iframeRef}
              src={resolvedEmbedUrl}
              title={title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        )}

        {/* Captions Overlay Bar */}
        {captionsEnabled && sections.length > 0 && (
          <div
            className="border-t border-slate-800 bg-slate-900/95 px-4 py-2.5 text-center"
            aria-live="polite"
          >
            <p className="text-xs font-medium text-amber-200">
              [CC · {sections[activeCaptionIdx]?.stage}]{" "}
              {sections[activeCaptionIdx]?.caption}
            </p>
          </div>
        )}
      </div>

      {/* Controls: Captions Toggle, Speed Selector, Mark as Watched */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCaptionsEnabled((c) => !c)}
            aria-pressed={captionsEnabled}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              captionsEnabled
                ? "border-brand-500 bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200"
                : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <Subtitles className="h-3.5 w-3.5" aria-hidden="true" />
            Captions {captionsEnabled ? "On" : "Off"}
          </button>

          <div
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
            role="group"
            aria-label="Playback speed"
          >
            <FastForward className="ml-1.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {SPEEDS.map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => handleSpeedChange(spd)}
                className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                  playbackSpeed === spd
                    ? "bg-brand-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={async () => {
            await recordWatchState(true, false);
            onContinueToGame();
          }}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold shadow-sm transition ${
            watched
              ? "bg-emerald-600 text-white hover:bg-emerald-700"
              : "bg-brand-600 text-white hover:bg-brand-700"
          }`}
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          {watched ? "Watched · Start Mini-Games" : "Mark as Watched & Play (+10 XP)"}
        </button>
      </div>

      {/* Transcript & Visual Walkthrough Script */}
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setTranscriptOpen((o) => !o)}
          aria-expanded={transcriptOpen}
          className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-bold text-slate-900 dark:text-white"
        >
          <span className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden="true" />
            Video Transcript &amp; Script Walkthrough
          </span>
          {transcriptOpen ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        {transcriptOpen && (
          <div className="border-t border-slate-100 p-4 dark:border-slate-800">
            {sections.length > 0 ? (
              <div className="space-y-3">
                {sections.map((sec, idx) => (
                  <button
                    key={sec.stage}
                    type="button"
                    onClick={() => setActiveCaptionIdx(idx)}
                    className={`block w-full rounded-xl border p-3 text-left transition ${
                      activeCaptionIdx === idx
                        ? "border-brand-400 bg-brand-50/50 dark:border-brand-700 dark:bg-brand-950/30"
                        : "border-slate-100 hover:border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-brand-700 dark:text-brand-300">
                        {sec.stage}
                      </span>
                      <span className="font-mono text-slate-400">{sec.timestamp}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {sec.narration}
                    </p>
                    {sec.codeSnippet && (
                      <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-2.5 font-mono text-xs text-emerald-300">
                        {sec.codeSnippet}
                      </pre>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <pre className="whitespace-pre-wrap text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {transcript}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
