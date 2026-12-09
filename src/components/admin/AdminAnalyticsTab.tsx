"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, Clock, AlertCircle, Gamepad2 } from "lucide-react";

interface AnalyticsData {
  statusSummary: { OPEN: number; IN_REVIEW: number; RESOLVED: number };
  totalAttempts: number;
  avgCompletionTimeSec: number;
  mostReportedTopics: { slug: string; title: string; count: number }[];
  gameSuccessRates: {
    gameType: string;
    attempts: number;
    successRate: number;
    avgDurationSec: number;
  }[];
  dropOffPoints: {
    levelId: string;
    topicTitle: string;
    levelNumber: number;
    title: string;
    attempts: number;
    passes: number;
    passRate: number;
  }[];
}

export function AdminAnalyticsTab() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => setData(json))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="h-60 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        Unable to load analytics.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          icon={AlertCircle}
          label="Open / In Review Tickets"
          value={`${data.statusSummary.OPEN} / ${data.statusSummary.IN_REVIEW}`}
        />
        <MetricCard
          icon={BarChart3}
          label="Resolved Tickets"
          value={`${data.statusSummary.RESOLVED}`}
        />
        <MetricCard
          icon={Gamepad2}
          label="Total Game Attempts"
          value={`${data.totalAttempts}`}
        />
        <MetricCard
          icon={Clock}
          label="Avg Completion Time"
          value={`${data.avgCompletionTimeSec}s`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Most-Reported Topics
          </h2>
          {data.mostReportedTopics.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No topic reports yet.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {data.mostReportedTopics.map((item) => (
                <li
                  key={item.slug}
                  className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2 text-sm dark:border-slate-800"
                >
                  <span className="font-medium">{item.title}</span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                    {item.count} reports
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Success Rate by Mini-Game Type
          </h2>
          {data.gameSuccessRates.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No game attempts recorded yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.gameSuccessRates.map((g) => (
                <div key={g.gameType}>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{g.gameType}</span>
                    <span>
                      {g.successRate}% ({g.attempts} attempts · {g.avgDurationSec}s avg)
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{ width: `${g.successRate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Drop-Off Points per Level (Lowest Pass Rates)
        </h2>
        {data.dropOffPoints.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">No level attempt data yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Topic</th>
                  <th className="py-2 pr-4">Level</th>
                  <th className="py-2 pr-4">Attempts</th>
                  <th className="py-2">Pass Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.dropOffPoints.map((row) => (
                  <tr key={row.levelId}>
                    <td className="py-2.5 pr-4 font-semibold">{row.topicTitle}</td>
                    <td className="py-2.5 pr-4">
                      Lv.{row.levelNumber}: {row.title}
                    </td>
                    <td className="py-2.5 pr-4">{row.attempts}</td>
                    <td className="py-2.5 font-bold">{row.passRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof BarChart3;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <Icon className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden="true" />
      <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
        {value}
      </p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
