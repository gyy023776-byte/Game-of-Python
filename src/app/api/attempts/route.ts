import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateUserLevel } from "@/lib/curriculum";
import {
  evaluateAndAwardBadges,
  higherStatus,
  recordDailyStreak,
  unlockNextTopicIfCompleted,
} from "@/lib/progress-service";

const attemptSchema = z.object({
  levelId: z.string().min(1),
  topicSlug: z.string().min(1),
  submittedCode: z.string().max(10000).optional(),
  passed: z.boolean(),
  hintsUsed: z.number().int().min(0).max(3).default(0),
  durationSec: z.number().int().min(0).max(3600).default(0),
  errorMessage: z.string().max(500).optional(),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = attemptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid attempt payload" },
        { status: 400 }
      );
    }

    const { levelId, topicSlug, submittedCode, passed, hintsUsed, durationSec, errorMessage } =
      parsed.data;
    const userId = session.user.id;

    const level = await prisma.level.findUnique({
      where: { id: levelId },
      include: {
        lesson: {
          include: {
            topic: true,
            levels: { select: { id: true, levelNumber: true } },
          },
        },
      },
    });

    if (!level || level.lesson.topic.slug !== topicSlug) {
      return NextResponse.json({ error: "Level not found" }, { status: 404 });
    }

    const previouslyPassed = await prisma.gameAttempt.findFirst({
      where: { userId, levelId, passed: true },
      select: { id: true },
    });

    const isHintFree = topicSlug === "hello-world-print";
    const hintPenalty = isHintFree ? 0 : hintsUsed * 3;
    const xpAwarded =
      passed && !previouslyPassed ? Math.max(5, level.xpReward - hintPenalty) : 0;

    const attempt = await prisma.gameAttempt.create({
      data: {
        userId,
        levelId,
        submittedCode: submittedCode ?? null,
        passed,
        hintsUsed,
        xpAwarded,
        durationSec,
        errorMessage: errorMessage ?? null,
      },
    });

    const allLevelIds = level.lesson.levels.map((l) => l.id);
    const passedAttempts = await prisma.gameAttempt.findMany({
      where: {
        userId,
        levelId: { in: allLevelIds },
        passed: true,
      },
      distinct: ["levelId"],
      select: { levelId: true },
    });

    const totalLevels = Math.max(1, allLevelIds.length);
    const passedCount = passedAttempts.length;
    const allLevelsDone = passedCount >= totalLevels;
    const percent = allLevelsDone
      ? 100
      : Math.round((passedCount / totalLevels) * 100);

    const existingProg = await prisma.progress.findUnique({
      where: {
        userId_topicId: {
          userId,
          topicId: level.lesson.topic.id,
        },
      },
    });

    const targetStatus = allLevelsDone ? "COMPLETED" : "IN_PROGRESS";
    const nextStatus = existingProg
      ? higherStatus(existingProg.status, targetStatus)
      : targetStatus;

    const bonusTopicXp =
      allLevelsDone &&
      existingProg?.status !== "COMPLETED" &&
      existingProg?.status !== "MASTERED"
        ? level.lesson.topic.xpReward
        : 0;
    const totalXpDelta = xpAwarded + bonusTopicXp;

    await prisma.progress.upsert({
      where: {
        userId_topicId: {
          userId,
          topicId: level.lesson.topic.id,
        },
      },
      update: {
        status: nextStatus,
        percent: Math.max(existingProg?.percent ?? 0, percent),
        currentLevel: Math.max(
          existingProg?.currentLevel ?? 1,
          Math.min(totalLevels, level.levelNumber + (passed ? 1 : 0))
        ),
        xpEarned: { increment: totalXpDelta },
        timeSpentSec: { increment: durationSec },
        attemptsCount: { increment: 1 },
        correctCount: { increment: passed ? 1 : 0 },
        completedAt:
          allLevelsDone && !existingProg?.completedAt
            ? new Date()
            : existingProg?.completedAt,
        lastAccessedAt: new Date(),
      },
      create: {
        userId,
        topicId: level.lesson.topic.id,
        status: nextStatus,
        percent,
        currentLevel: Math.min(totalLevels, level.levelNumber + (passed ? 1 : 0)),
        xpEarned: totalXpDelta,
        timeSpentSec: durationSec,
        attemptsCount: 1,
        correctCount: passed ? 1 : 0,
        completedAt: allLevelsDone ? new Date() : null,
      },
    });

    if (totalXpDelta > 0) {
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { xp: { increment: totalXpDelta } },
        select: { xp: true },
      });
      await prisma.user.update({
        where: { id: userId },
        data: { level: calculateUserLevel(updatedUser.xp) },
      });
    }

    await recordDailyStreak(
      userId,
      totalXpDelta,
      bonusTopicXp > 0 ? 1 : 0
    );

    if (allLevelsDone) {
      await unlockNextTopicIfCompleted(userId, level.lesson.topic.order);
    }

    await evaluateAndAwardBadges(userId);

    return NextResponse.json({
      attempt,
      xpAwarded: totalXpDelta,
      topicCompleted: allLevelsDone,
      percent,
    });
  } catch (error) {
    console.error("POST /api/attempts error:", error);
    return NextResponse.json(
      { error: "Failed to record attempt" },
      { status: 500 }
    );
  }
}
