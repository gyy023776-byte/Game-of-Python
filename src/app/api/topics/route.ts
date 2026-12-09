import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CURRICULUM_TOPICS, WORLDS } from "@/lib/curriculum";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const dbTopics = await prisma.topic.findMany({
      orderBy: [{ worldOrder: "asc" }, { order: "asc" }],
      include: {
        lessons: {
          orderBy: { order: "asc" },
          select: {
            id: true,
            title: true,
            _count: { select: { levels: true } },
          },
        },
        video: {
          select: { id: true, title: true, durationSec: true },
        },
      },
    });

    const progressMap = new Map<
      string,
      { status: string; percent: number; currentLevel: number; xpEarned: number }
    >();

    if (session?.user?.id) {
      const progressRows = await prisma.progress.findMany({
        where: { userId: session.user.id },
        select: {
          topicId: true,
          status: true,
          percent: true,
          currentLevel: true,
          xpEarned: true,
        },
      });
      for (const row of progressRows) {
        progressMap.set(row.topicId, {
          status: row.status,
          percent: row.percent,
          currentLevel: row.currentLevel,
          xpEarned: row.xpEarned,
        });
      }
    }

    const sourceTopics =
      dbTopics.length > 0
        ? dbTopics.map((t, index) => {
            const p = progressMap.get(t.id);
            return {
              id: t.id,
              slug: t.slug,
              title: t.title,
              world: t.world,
              worldOrder: t.worldOrder,
              order: t.order,
              description: t.description,
              isDifficult: t.isDifficult,
              estimatedMin: t.estimatedMin,
              xpReward: t.xpReward,
              hasVideo: Boolean(t.video) || t.isDifficult,
              levelsCount: t.lessons.reduce((acc, l) => acc + l._count.levels, 0),
              status: p?.status ?? (index === 0 ? "UNLOCKED" : "LOCKED"),
              percent: p?.percent ?? 0,
              currentLevel: p?.currentLevel ?? 1,
              xpEarned: p?.xpEarned ?? 0,
            };
          })
        : CURRICULUM_TOPICS.map((t, index) => ({
            id: t.slug,
            slug: t.slug,
            title: t.title,
            world: t.world,
            worldOrder: t.worldOrder,
            order: t.order,
            description: t.description,
            isDifficult: t.isDifficult,
            estimatedMin: t.estimatedMin,
            xpReward: t.xpReward,
            hasVideo: t.isDifficult,
            levelsCount: 3,
            status: index === 0 ? "UNLOCKED" : "LOCKED",
            percent: 0,
            currentLevel: 1,
            xpEarned: 0,
          }));

    return NextResponse.json({
      worlds: WORLDS,
      topics: sourceTopics,
    });
  } catch (error) {
    console.warn("Falling back to static curriculum topics:", error);
    return NextResponse.json({
      worlds: WORLDS,
      topics: CURRICULUM_TOPICS.map((t, index) => ({
        id: t.slug,
        slug: t.slug,
        title: t.title,
        world: t.world,
        worldOrder: t.worldOrder,
        order: t.order,
        description: t.description,
        isDifficult: t.isDifficult,
        estimatedMin: t.estimatedMin,
        xpReward: t.xpReward,
        hasVideo: t.isDifficult,
        levelsCount: 3,
        status: index === 0 ? "UNLOCKED" : "LOCKED",
        percent: 0,
        currentLevel: 1,
        xpEarned: 0,
      })),
    });
  }
}
