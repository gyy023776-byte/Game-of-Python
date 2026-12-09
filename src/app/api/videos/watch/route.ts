import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateUserLevel } from "@/lib/curriculum";
import { evaluateAndAwardBadges, recordDailyStreak } from "@/lib/progress-service";

const watchSchema = z.object({
  topicSlug: z.string().min(1).max(100),
  watched: z.boolean(),
  skipped: z.boolean().default(false),
  watchedSec: z.number().int().min(0).max(3600).default(0),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = watchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid video watch payload" }, { status: 400 });
    }

    const { topicSlug, watched, skipped, watchedSec } = parsed.data;
    const topic = await prisma.topic.findUnique({
      where: { slug: topicSlug },
      include: { video: true },
    });

    if (!topic || !topic.video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    const existing = await prisma.videoWatch.findUnique({
      where: {
        userId_videoId: {
          userId: session.user.id,
          videoId: topic.video.id,
        },
      },
    });

    const firstTimeWatched = watched && !existing?.watched;

    const record = await prisma.videoWatch.upsert({
      where: {
        userId_videoId: {
          userId: session.user.id,
          videoId: topic.video.id,
        },
      },
      update: {
        watched: existing?.watched || watched,
        skipped: watched ? false : skipped,
        watchedSec: Math.max(existing?.watchedSec ?? 0, watchedSec),
        completedAt:
          watched && !existing?.completedAt ? new Date() : existing?.completedAt,
      },
      create: {
        userId: session.user.id,
        videoId: topic.video.id,
        watched,
        skipped,
        watchedSec,
        completedAt: watched ? new Date() : null,
      },
    });

    if (firstTimeWatched) {
      const updatedUser = await prisma.user.update({
        where: { id: session.user.id },
        data: { xp: { increment: 10 } },
        select: { xp: true },
      });
      await prisma.user.update({
        where: { id: session.user.id },
        data: { level: calculateUserLevel(updatedUser.xp) },
      });
      await recordDailyStreak(session.user.id, 10, 0);
      await evaluateAndAwardBadges(session.user.id);
    }

    return NextResponse.json({
      videoWatch: record,
      xpAwarded: firstTimeWatched ? 10 : 0,
    });
  } catch (error) {
    console.error("POST /api/videos/watch error:", error);
    return NextResponse.json(
      { error: "Failed to record video watch" },
      { status: 500 }
    );
  }
}
