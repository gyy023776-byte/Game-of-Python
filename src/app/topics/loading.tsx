import React from "react";

export default function TopicsLoading() {
  return (
    <div
      className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6"
      aria-busy="true"
      aria-label="Loading Topic Map"
    >
      <div className="h-36 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-64 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-64 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}
