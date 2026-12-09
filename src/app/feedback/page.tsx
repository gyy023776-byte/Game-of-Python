"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, Eye, MessageSquare } from "lucide-react";
import { GUEST_FEEDBACK_IDS_KEY } from "@/components/feedback/FloatingFeedbackButton";
import { useProgress } from "@/components/providers/ProgressProvider";

interface StudentFeedbackItem {
  id: string;
  type: string;
  status: "OPEN" | "IN_REVIEW" | "RESOLVED";
  message: string;
  levelNumber: number | null;
  createdAt: string;
  topic: { slug: string; title: string } | null;
  replies: {
    id: string;
    message: string;
    createdAt: string;
    author: { name: string | null; role: string };
  }[];
}

const STATUS_BADGE = {
  OPEN: {
    label: "Open",
    icon: Clock,
    cls: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  },
  IN_REVIEW: {
    label: "In Review",
    icon: Eye,
    cls: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  },
  RESOLVED: {
    label: "Resolved",
    icon: CheckCircle2,
    cls: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  },
} as const;

export default function StudentFeedbackPage() {
  const { isGuest } = useProgress();
  const [items, setItems] = useState<StudentFeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        let url = "/api/feedback";
        if (isGuest && typeof window !== "undefined") {
          const ids = JSON.parse(
            window.localStorage.getItem(GUEST_FEEDBACK_IDS_KEY) ?? "[]"
          ) as string[];
          if (ids.length > 0) {
            url = `/api/feedback?ids=${encodeURIComponent(ids.join(","))}`;
          }
        }
        const res = await fetch(url, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setItems(data.feedbacks ?? []);
        }
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [isGuest]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        href="/topics"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Topic Map
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            My Submitted Feedback
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Track status updates (Open → In Review → Resolved) and replies from the team.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <MessageSquare
            className="mx-auto h-8 w-8 text-slate-400"
            aria-hidden="true"
          />
          <p className="mt-3 font-semibold text-slate-900 dark:text-white">
            No feedback submitted yet
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Use the floating &ldquo;Give Feedback&rdquo; button on any lesson page whenever you spot an issue or idea.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((item) => {
            const badge = STATUS_BADGE[item.status];
            const Icon = badge.icon;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {item.type.replace("_", " ")}
                    </span>
                    {item.topic && (
                      <Link
                        href={`/topics/${item.topic.slug}`}
                        className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
                      >
                        {item.topic.title}
                        {item.levelNumber ? ` · Lv.${item.levelNumber}` : ""}
                      </Link>
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {badge.label}
                  </span>
                </div>

                <p className="mt-3 text-sm text-slate-800 dark:text-slate-100">
                  {item.message}
                </p>

                {item.replies.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    {item.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="rounded-xl bg-brand-50/70 p-3 text-xs dark:bg-brand-950/40"
                      >
                        <p className="font-bold text-brand-900 dark:text-brand-200">
                          {reply.author.name || "Team"} ({reply.author.role})
                        </p>
                        <p className="mt-1 text-slate-700 dark:text-slate-200">
                          {reply.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
