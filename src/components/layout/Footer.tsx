import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white/70 py-8 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
        <p>
          <span className="font-semibold text-slate-900 dark:text-slate-200">
            Game of Python
          </span>{" "}
          · Beginner-friendly Python learning through interactive games.
        </p>
        <div className="flex items-center gap-5">
          <Link href="/topics" className="hover:text-brand-600 dark:hover:text-brand-400">
            Topic Map
          </Link>
          <Link href="/profile" className="hover:text-brand-600 dark:hover:text-brand-400">
            Progress &amp; Badges
          </Link>
          <Link href="/auth/signin" className="hover:text-brand-600 dark:hover:text-brand-400">
            Sign In
          </Link>
        </div>
      </div>
    </footer>
  );
}
