import React from "react";

export default function TopicLessonLoading() {
  return (
    <div
      className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6"
      aria-busy="true"
      aria-label="Loading Lesson"
    >
      <div className="h-5 w-32 animate-pulse rounded-md bg-slate-200 dark:bg-slate-800" />
      <div className="h-96 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}
