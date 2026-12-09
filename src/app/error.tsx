"use client";

import React from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
        Something hit a small snag
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Don&apos;t worry — your saved progress is safe. Try reloading this view or return to the Topic Map.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try Again
        </button>
        <Link
          href="/topics"
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
        >
          Topic Map
        </Link>
      </div>
    </div>
  );
}
