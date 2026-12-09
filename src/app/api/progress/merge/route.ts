import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mergeProgressSchema } from "@/lib/validations/progress";
import { calculateUserLevel } from "@/lib/curriculum";
import {
  applyOnboardingForUser,
  evaluateAndAwardBadges,
  higherStatus,
  unlockNextTopicIfCompleted,
} from "@/lib/progress-service";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = mergeProgressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid merge payload" },
        { status: 400 }
      );
    }

    const { xp, onboardingCompleted, experienceLevel, topics, activityDates } =
      parsed.data;
    const userId = session.user.id;

    const allTopics = await prisma.topic.findMany({
      select: { id: true, slug: true, order: true },
    });
    const topicBySlug = new Map(allTopics.map((t) => [t.slug, t]));

    for (const [slug, guestProg] of Object.entries(topics)) {
      const topic = topicBySlug.get(slug);
      if (!topic) continue;

      const existing = await prisma.progress.findUnique({
        where: { userId_topicId: { userId, topicId: topic.id } },
      });

      const mergedStatus = existing
        ? higherStatus(existing.status, guestProg.status)
        : guestProg.status;

      const isCompleted =
        mergedStatus === "COMPLETED" || mergedStatus === "MASTERED";

      await prisma.progress.upsert({
        where: { userId_topicId: { userId, topicId: topic.id } },
        update: {
          status: mergedStatus,
          percent: Math.max(existing?.percent ?? 0, guestProg.percent),
          currentLevel: Math.max(
            existing?.currentLevel ?? 1,
            guestProg.currentLevel
          ),
          xpEarned: Math.max(existing?.xpEarned ?? 0, guestProg.xpEarned),
          timeSpentSec:
            (existing?.timeSpentSec ?? 0) + guestProg.timeSpentSec,
          attemptsCount:
            (existing?.attemptsCount ?? 0) + guestProg.attemptsCount,
          correctCount:
            (existing?.correctCount ?? 0) + guestProg.correctCount,
          completedAt:
            isCompleted && !existing?.completedAt
              ? new Date()
              : existing?.completedAt,
        },
        create: {
          userId,
          topicId: topic.id,
          status: mergedStatus,
          percent: guestProg.percent,
          currentLevel: guestProg.currentLevel,
          xpEarned: guestProg.xpEarned,
          timeSpentSec: guestProg.timeSpentSec,
          attemptsCount: guestProg.attemptsCount,
          correctCount: guestProg.correctCount,
          completedAt: isCompleted ? new Date() : null,
        },
      });

      if (isCompleted) {
        await unlockNextTopicIfCompleted(userId, topic.order);
      }
    }

    if (activityDates) {
      for (const [dateStr, activity] of Object.entries(activityDates)) {
        const parsedDate = new Date(`${dateStr}T00:00:00.000Z`);
        if (Number.isNaN(parsedDate.getTime())) continue;
        await prisma.streakLog.upsert({
          where: { userId_date: { userId, date: parsedDate } },
          update: {
            xpEarned: { increment: activity.xpEarned },
            lessons: { increment: activity.lessons },
          },
          create: {
            userId,
            date: parsedDate,
            xpEarned: activity.xpEarned,
            lessons: activity.lessons,
          },
        });
      }
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { xp: true, onboardingCompleted: true },
    });

    const nextXp = (currentUser?.xp ?? 0) + xp;
    await prisma.user.update({
      where: { id: userId },
      data: {
        xp: nextXp,
        level: calculateUserLevel(nextXp),
        lastActiveAt: new Date(),
      },
    });

    if (
      onboardingCompleted &&
      experienceLevel &&
      !currentUser?.onboardingCompleted
    ) {
      await applyOnboardingForUser(userId, experienceLevel);
    }

    await evaluateAndAwardBadges(userId);

    return NextResponse.json({ merged: true, xp: nextXp });
  } catch (error) {
    console.error("POST /api/progress/merge error:", error);
    return NextResponse.json(
      { error: "Failed to merge guest progress" },
      { status: 500 }
    );
  }
}
