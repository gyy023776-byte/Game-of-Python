import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffSession } from "@/lib/admin-auth";

export async function GET() {
  const auth = await requireStaffSession();
  if (!auth.ok) return auth.response;

  try {
    const [feedbackCountsByStatus, feedbacksWithTopic, attempts] = await Promise.all([
      prisma.feedback.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.feedback.findMany({
        where: { topicId: { not: null } },
        select: {
          topic: { select: { slug: true, title: true } },
        },
      }),
      prisma.gameAttempt.findMany({
        select: {
          passed: true,
          durationSec: true,
          level: {
            select: {
              id: true,
              levelNumber: true,
              title: true,
              gameType: true,
              lesson: {
                select: {
                  topic: { select: { slug: true, title: true } },
                },
              },
            },
          },
        },
      }),
    ]);

    // 1. Most-reported topics
    const topicReportMap = new Map<string, { slug: string; title: string; count: number }>();
    for (const row of feedbacksWithTopic) {
      if (!row.topic) continue;
      const existing = topicReportMap.get(row.topic.slug);
      if (existing) {
        existing.count += 1;
      } else {
        topicReportMap.set(row.topic.slug, {
          slug: row.topic.slug,
          title: row.topic.title,
          count: 1,
        });
      }
    }
    const mostReportedTopics = Array.from(topicReportMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // 2. Success rate per game type + average completion time
    const gameStatsMap = new Map<
      string,
      { gameType: string; total: number; passed: number; totalDurationSec: number }
    >();
    const levelStatsMap = new Map<
      string,
      {
        levelId: string;
        topicTitle: string;
        levelNumber: number;
        title: string;
        attempts: number;
        passes: number;
      }
    >();

    let totalDuration = 0;
    for (const att of attempts) {
      totalDuration += att.durationSec;

      const gt = att.level.gameType;
      const gEntry = gameStatsMap.get(gt) ?? {
        gameType: gt,
        total: 0,
        passed: 0,
        totalDurationSec: 0,
      };
      gEntry.total += 1;
      if (att.passed) gEntry.passed += 1;
      gEntry.totalDurationSec += att.durationSec;
      gameStatsMap.set(gt, gEntry);

      const lEntry = levelStatsMap.get(att.level.id) ?? {
        levelId: att.level.id,
        topicTitle: att.level.lesson.topic.title,
        levelNumber: att.level.levelNumber,
        title: att.level.title,
        attempts: 0,
        passes: 0,
      };
      lEntry.attempts += 1;
      if (att.passed) lEntry.passes += 1;
      levelStatsMap.set(att.level.id, lEntry);
    }

    const gameSuccessRates = Array.from(gameStatsMap.values()).map((g) => ({
      gameType: g.gameType,
      attempts: g.total,
      successRate: g.total > 0 ? Math.round((g.passed / g.total) * 100) : 0,
      avgDurationSec: g.total > 0 ? Math.round(g.totalDurationSec / g.total) : 0,
    }));

    // 3. Drop-off points (lowest pass rates with at least 1 attempt)
    const dropOffPoints = Array.from(levelStatsMap.values())
      .map((l) => ({
        ...l,
        passRate: l.attempts > 0 ? Math.round((l.passes / l.attempts) * 100) : 0,
      }))
      .sort((a, b) => a.passRate - b.passRate)
      .slice(0, 8);

    const statusSummary = {
      OPEN: 0,
      IN_REVIEW: 0,
      RESOLVED: 0,
    };
    for (const s of feedbackCountsByStatus) {
      statusSummary[s.status] = s._count._all;
    }

    return NextResponse.json({
      statusSummary,
      totalAttempts: attempts.length,
      avgCompletionTimeSec:
        attempts.length > 0 ? Math.round(totalDuration / attempts.length) : 0,
      mostReportedTopics,
      gameSuccessRates,
      dropOffPoints,
    });
  } catch (error) {
    console.error("GET /api/admin/analytics error:", error);
    return NextResponse.json(
      { error: "Failed to load analytics" },
      { status: 500 }
    );
  }
}
