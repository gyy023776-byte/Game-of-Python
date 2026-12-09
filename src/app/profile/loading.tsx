import React from "react";

export default function ProfileLoading() {
  return (
    <div
      className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6"
      aria-busy="true"
      aria-label="Loading Profile"
    >
      <div className="h-44 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-56 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-56 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}
