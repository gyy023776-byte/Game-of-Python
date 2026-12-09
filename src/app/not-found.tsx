import React from "react";
import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">
        Page Not Found
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Looks like this Python path doesn&apos;t exist yet. Let&apos;s head back to the adventure map!
      </p>
      <Link
        href="/topics"
        className="mt-6 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Open Topic Map
      </Link>
    </div>
  );
}
