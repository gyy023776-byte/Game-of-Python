"use client";

import React, { useMemo } from "react";
import { ActivityDay } from "@/components/providers/ProgressProvider";

interface ActivityHeatmapProps {
  days: ActivityDay[];
}

export function ActivityHeatmap({ days }: ActivityHeatmapProps) {
  const grid = useMemo(() => {
    const byDate = new Map(days.map((d) => [d.date, d]));
    const cells: { date: string; xp: number; lessons: number }[] = [];
    const today = new Date();
    for (let i = 83; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const entry = byDate.get(key);
      cells.push({
        date: key,
        xp: entry?.xpEarned ?? 0,
        lessons: entry?.lessons ?? 0,
      });
    }
    return cells;
  }, [days]);

  const getCellClass = (xp: number) => {
    if (xp === 0) return "bg-slate-200 dark:bg-slate-800";
    if (xp < 25) return "bg-sky-200 dark:bg-sky-900";
    if (xp < 60) return "bg-sky-400 dark:bg-sky-700";
    return "bg-brand-600 dark:bg-brand-400";
  };

  return (
    <div>
      <div className="grid grid-flow-col grid-rows-7 gap-1.5 overflow-x-auto pb-2">
        {grid.map((cell) => (
          <div
            key={cell.date}
            title={`${cell.date}: ${cell.xp} XP, ${cell.lessons} lessons`}
            aria-label={`${cell.date}: ${cell.xp} XP`}
            className={`h-4 w-4 rounded-sm ${getCellClass(cell.xp)}`}
          />
        ))}
      </div>
      <div className="mt-2 flex items-center justify-end gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>Less</span>
        <span className="h-3 w-3 rounded-sm bg-slate-200 dark:bg-slate-800" />
        <span className="h-3 w-3 rounded-sm bg-sky-200 dark:bg-sky-900" />
        <span className="h-3 w-3 rounded-sm bg-sky-400 dark:bg-sky-700" />
        <span className="h-3 w-3 rounded-sm bg-brand-600 dark:bg-brand-400" />
        <span>More</span>
      </div>
    </div>
  );
}
