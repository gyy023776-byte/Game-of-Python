import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { progressUpdateSchema } from "@/lib/validations/progress";
import { calculateUserLevel } from "@/lib/curriculum";
import {
  evaluateAndAwardBadges,
  getUserProgressSummary,
  higherStatus,
  recordDailyStreak,
  unlockNextTopicIfCompleted,
} from "@/lib/progress-service";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await getUserProgressSummary(session.user.id);
    if (!summary) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json(summary);
  } catch (error) {
    console.error("GET /api/progress error:", error);
    return NextResponse.json(
      { error: "Failed to load progress" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = progressUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid progress payload" },
        { status: 400 }
      );
    }

    const {
      topicSlug,
      status,
      percent,
      currentLevel,
      xpDelta,
      timeSpentDeltaSec,
      passedAttempt,
    } = parsed.data;

    const topic = await prisma.topic.findUnique({
      where: { slug: topicSlug },
    });

    if (!topic) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }

    const existing = await prisma.progress.findUnique({
      where: {
        userId_topicId: {
          userId: session.user.id,
          topicId: topic.id,
        },
      },
    });

    const nextStatus = status
      ? existing
        ? higherStatus(existing.status, status)
        : status
      : existing?.status ?? "IN_PROGRESS";

    const nextPercent = Math.max(existing?.percent ?? 0, percent ?? 0);
    const nextLevel = Math.max(existing?.currentLevel ?? 1, currentLevel ?? 1);
    const isNowCompleted =
      nextStatus === "COMPLETED" || nextStatus === "MASTERED";

    const updatedProgress = await prisma.progress.upsert({
      where: {
        userId_topicId: {
          userId: session.user.id,
          topicId: topic.id,
        },
      },
      update: {
        status: nextStatus,
        percent: isNowCompleted ? 100 : nextPercent,
        currentLevel: nextLevel,
        xpEarned: { increment: xpDelta },
        timeSpentSec: { increment: timeSpentDeltaSec },
        attemptsCount: {
          increment: passedAttempt !== undefined ? 1 : 0,
        },
        correctCount: {
          increment: passedAttempt === true ? 1 : 0,
        },
        completedAt:
          isNowCompleted && !existing?.completedAt ? new Date() : existing?.completedAt,
        masteredAt:
          nextStatus === "MASTERED" && !existing?.masteredAt
            ? new Date()
            : existing?.masteredAt,
        lastAccessedAt: new Date(),
      },
      create: {
        userId: session.user.id,
        topicId: topic.id,
        status: nextStatus,
        percent: isNowCompleted ? 100 : nextPercent,
        currentLevel: nextLevel,
        xpEarned: xpDelta,
        timeSpentSec: timeSpentDeltaSec,
        attemptsCount: passedAttempt !== undefined ? 1 : 0,
        correctCount: passedAttempt === true ? 1 : 0,
        completedAt: isNowCompleted ? new Date() : null,
        masteredAt: nextStatus === "MASTERED" ? new Date() : null,
      },
    });

    if (xpDelta > 0) {
      const updatedUser = await prisma.user.update({
        where: { id: session.user.id },
        data: { xp: { increment: xpDelta } },
        select: { xp: true },
      });
      await prisma.user.update({
        where: { id: session.user.id },
        data: { level: calculateUserLevel(updatedUser.xp) },
      });
    }

    await recordDailyStreak(
      session.user.id,
      xpDelta,
      isNowCompleted && existing?.status !== "COMPLETED" && existing?.status !== "MASTERED"
        ? 1
        : 0
    );

    if (isNowCompleted) {
      await unlockNextTopicIfCompleted(session.user.id, topic.order);
    }

    await evaluateAndAwardBadges(session.user.id);

    return NextResponse.json({ progress: updatedProgress });
  } catch (error) {
    console.error("POST /api/progress error:", error);
    return NextResponse.json(
      { error: "Failed to save progress" },
      { status: 500 }
    );
  }
}
