"use client";

import React, { useState } from "react";
import { BarChart3, Inbox, Layers, ShieldCheck } from "lucide-react";
import { AdminInboxTab } from "./AdminInboxTab";
import { AdminAnalyticsTab } from "./AdminAnalyticsTab";
import { AdminContentTab } from "./AdminContentTab";

export function AdminDashboard({ role }: { role: string }) {
  const [tab, setTab] = useState<"inbox" | "analytics" | "cms">("inbox");

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Role: {role}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            Developer &amp; Content Admin
          </h1>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
          {(
            [
              ["inbox", "Feedback Inbox", Inbox],
              ["analytics", "Analytics", BarChart3],
              ["cms", "Content CMS", Layers],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === id
                  ? "bg-brand-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "inbox" && <AdminInboxTab />}
      {tab === "analytics" && <AdminAnalyticsTab />}
      {tab === "cms" && <AdminContentTab />}
    </div>
  );
}
