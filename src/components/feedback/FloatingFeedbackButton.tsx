"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ImagePlus, MessageSquarePlus, Send, X } from "lucide-react";
import { useProgress } from "@/components/providers/ProgressProvider";

export const GUEST_FEEDBACK_IDS_KEY = "gop_guest_feedback_ids_v1";

interface FloatingFeedbackButtonProps {
  topicSlug?: string;
  topicTitle?: string;
  levelNumber?: number;
  userCode?: string;
}

const FEEDBACK_TYPES = [
  { value: "BUG", label: "Bug" },
  { value: "CONFUSING_EXPLANATION", label: "Confusing explanation" },
  { value: "SUGGESTION", label: "Suggestion" },
  { value: "WRONG_ANSWER", label: "Wrong answer" },
  { value: "OTHER", label: "Other" },
] as const;

export function FloatingFeedbackButton({
  topicSlug,
  topicTitle,
  levelNumber,
  userCode,
}: FloatingFeedbackButtonProps) {
  const { isGuest } = useProgress();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<(typeof FEEDBACK_TYPES)[number]["value"]>("BUG");
  const [message, setMessage] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setScreenshotUrl(null);
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setFileError("Please upload a PNG, JPG, or WebP screenshot.");
      return;
    }
    if (file.size > 1_000_000) {
      setFileError("Screenshot must be under 1 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setScreenshotUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const browserInfo =
      typeof window !== "undefined"
        ? `${navigator.userAgent} (${window.innerWidth}x${window.innerHeight})`
        : "";

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          message,
          guestEmail: isGuest && guestEmail ? guestEmail : undefined,
          topicSlug,
          levelNumber,
          screenshotUrl: screenshotUrl ?? undefined,
          userCode: userCode ? userCode.slice(0, 4000) : undefined,
          browserInfo,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not send feedback.");
        return;
      }

      const createdId = data.feedback?.id as string | undefined;
      if (createdId && isGuest && typeof window !== "undefined") {
        try {
          const prev = JSON.parse(
            window.localStorage.getItem(GUEST_FEEDBACK_IDS_KEY) ?? "[]"
          ) as string[];
          window.localStorage.setItem(
            GUEST_FEEDBACK_IDS_KEY,
            JSON.stringify([createdId, ...prev].slice(0, 20))
          );
        } catch {
          // Ignore
        }
      }

      setSubmittedId(createdId ?? "sent");
      setMessage("");
      setScreenshotUrl(null);
    } catch {
      setError("Network error while sending feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setSubmittedId(null);
          setError(null);
        }}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-brand-700"
        aria-label="Give Feedback"
      >
        <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
        <span>Give Feedback</span>
      </button>

      <AnimatePresence>
        {open && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-modal-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close feedback dialog"
                className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>

              <h2
                id="feedback-modal-title"
                className="text-xl font-bold text-slate-900 dark:text-white"
              >
                Send Feedback
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Spot a bug, confusing hint, or idea? We automatically attach your current topic, level, and code context.
              </p>

              {submittedId ? (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    Thank you! Your feedback has been received.
                  </div>
                  <p className="mt-1 text-xs">
                    You can track its status (Open → In Review → Resolved) anytime on your Feedback page.
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <Link
                      href="/feedback"
                      onClick={() => setOpen(false)}
                      className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      View My Feedback
                    </Link>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="text-xs font-semibold underline"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                    >
                      {error}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="fb-type"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Feedback Type
                    </label>
                    <select
                      id="fb-type"
                      value={type}
                      onChange={(e) =>
                        setType(
                          e.target.value as (typeof FEEDBACK_TYPES)[number]["value"]
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    >
                      {FEEDBACK_TYPES.map((ft) => (
                        <option key={ft.value} value={ft.value}>
                          {ft.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="fb-message"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      What happened or what would help?
                    </label>
                    <textarea
                      id="fb-message"
                      required
                      minLength={5}
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe the issue or suggestion..."
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>

                  {isGuest && (
                    <div>
                      <label
                        htmlFor="fb-email"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Email (optional)
                      </label>
                      <input
                        id="fb-email"
                        type="email"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="fb-screenshot"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Optional Screenshot (PNG/JPG/WebP, max 1 MB)
                    </label>
                    <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-xs font-medium text-slate-600 hover:border-brand-400 dark:border-slate-700 dark:text-slate-300">
                      <ImagePlus className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {screenshotUrl ? "Screenshot attached (click to replace)" : "Attach a screenshot"}
                      </span>
                      <input
                        id="fb-screenshot"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                    {fileError && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {fileError}
                      </p>
                    )}
                  </div>

                  {/* Auto-attached context summary */}
                  <div className="rounded-xl bg-slate-100 p-3 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <p className="font-semibold">Auto-attached context:</p>
                    <p className="mt-0.5">
                      Topic: {topicTitle ?? topicSlug ?? "General"} · Level:{" "}
                      {levelNumber ?? "N/A"} · Code:{" "}
                      {userCode ? `${userCode.length} chars` : "None"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <Link
                      href="/feedback"
                      onClick={() => setOpen(false)}
                      className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
                    >
                      My Feedback History →
                    </Link>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      {submitting ? "Sending..." : "Submit Feedback"}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
