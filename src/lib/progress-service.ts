import { TopicStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateUserLevel } from "@/lib/curriculum";
import {
  ExperienceLevelValue,
  getUnlockedSlugsForExperience,
} from "@/lib/guest-storage";

const STATUS_RANK: Record<TopicStatus, number> = {
  LOCKED: 0,
  UNLOCKED: 1,
  IN_PROGRESS: 2,
  COMPLETED: 3,
  MASTERED: 4,
};

export function higherStatus(a: TopicStatus, b: TopicStatus): TopicStatus {
  return STATUS_RANK[a] >= STATUS_RANK[b] ? a : b;
}

export async function recordDailyStreak(userId: string, xpEarned: number, lessonsIncrement = 0) {
  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const yesterdayUtc = new Date(todayUtc);
  yesterdayUtc.setUTCDate(yesterdayUtc.getUTCDate() - 1);

  await prisma.streakLog.upsert({
    where: {
      userId_date: {
        userId,
        date: todayUtc,
      },
    },
    update: {
      xpEarned: { increment: xpEarned },
      lessons: { increment: lessonsIncrement },
    },
    create: {
      userId,
      date: todayUtc,
      xpEarned,
      lessons: lessonsIncrement,
    },
  });

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { currentStreak: true, longestStreak: true, lastActiveAt: true },
  });

  if (!user) return;

  let nextStreak = user.currentStreak;
  if (!user.lastActiveAt) {
    nextStreak = 1;
  } else {
    const lastDate = new Date(
      Date.UTC(
        user.lastActiveAt.getUTCFullYear(),
        user.lastActiveAt.getUTCMonth(),
        user.lastActiveAt.getUTCDate()
      )
    );
    if (lastDate.getTime() === yesterdayUtc.getTime()) {
      nextStreak = user.currentStreak + 1;
    } else if (lastDate.getTime() < yesterdayUtc.getTime()) {
      nextStreak = 1;
    } else if (nextStreak === 0) {
      nextStreak = 1;
    }
  }

  const longestStreak = Math.max(user.longestStreak, nextStreak);
  await prisma.user.update({
    where: { id: userId },
    data: {
      currentStreak: nextStreak,
      longestStreak,
      lastActiveAt: now,
    },
  });
}

export async function unlockNextTopicIfCompleted(
  userId: string,
  completedTopicOrder: number
) {
  const nextTopic = await prisma.topic.findFirst({
    where: { order: { gt: completedTopicOrder } },
    orderBy: [{ worldOrder: "asc" }, { order: "asc" }],
    select: { id: true },
  });

  if (!nextTopic) return;

  const existing = await prisma.progress.findUnique({
    where: { userId_topicId: { userId, topicId: nextTopic.id } },
  });

  if (!existing) {
    await prisma.progress.create({
      data: {
        userId,
        topicId: nextTopic.id,
        status: "UNLOCKED",
        percent: 0,
        currentLevel: 1,
      },
    });
  } else if (existing.status === "LOCKED") {
    await prisma.progress.update({
      where: { id: existing.id },
      data: { status: "UNLOCKED" },
    });
  }
}

export async function evaluateAndAwardBadges(userId: string) {
  const [badges, earned, completedProgress, user, passedAttemptsCount, watchedVideosCount] =
    await Promise.all([
      prisma.badge.findMany(),
      prisma.userBadge.findMany({
        where: { userId },
        select: { badgeId: true },
      }),
      prisma.progress.findMany({
        where: {
          userId,
          status: { in: ["COMPLETED", "MASTERED"] },
        },
        include: { topic: { select: { slug: true, world: true } } },
      }),
      prisma.user.findUnique({
        where: { id: userId },
        select: { currentStreak: true, longestStreak: true },
      }),
      prisma.gameAttempt.count({
        where: { userId, passed: true },
      }),
      prisma.videoWatch.count({
        where: { userId, watched: true },
      }),
    ]);

  const earnedSet = new Set(earned.map((e) => e.badgeId));
  const completedSlugs = new Set(completedProgress.map((p) => p.topic.slug));

  const basicsTopicsCount = await prisma.topic.count({
    where: { world: "Basics" },
  });
  const basicsCompletedCount = completedProgress.filter(
    (p) => p.topic.world === "Basics"
  ).length;

  for (const badge of badges) {
    if (earnedSet.has(badge.id)) continue;

    let shouldAward = false;
    if (badge.slug === "first-steps" && completedProgress.length >= 1) {
      shouldAward = true;
    } else if (
      badge.slug === "loop-master" &&
      completedSlugs.has("loops-for-while")
    ) {
      shouldAward = true;
    } else if (
      badge.slug === "seven-day-streak" &&
      (user?.longestStreak ?? 0) >= 7
    ) {
      shouldAward = true;
    } else if (
      badge.slug === "basics-champion" &&
      basicsTopicsCount > 0 &&
      basicsCompletedCount >= basicsTopicsCount
    ) {
      shouldAward = true;
    } else if (badge.slug === "bug-squasher" && passedAttemptsCount >= 5) {
      shouldAward = true;
    } else if (badge.slug === "video-scholar" && watchedVideosCount >= 3) {
      shouldAward = true;
    }

    if (shouldAward) {
      await prisma.userBadge.create({
        data: { userId, badgeId: badge.id },
      });
      await prisma.notification.create({
        data: {
          userId,
          title: `Badge Unlocked: ${badge.name}`,
          body: badge.description,
          link: "/profile",
        },
      });
    }
  }
}

export async function applyOnboardingForUser(
  userId: string,
  experienceLevel: ExperienceLevelValue
) {
  const unlockSlugs = getUnlockedSlugsForExperience(experienceLevel);
  const topics = await prisma.topic.findMany({
    where: { slug: { in: unlockSlugs } },
    select: { id: true },
  });

  for (const topic of topics) {
    const existing = await prisma.progress.findUnique({
      where: { userId_topicId: { userId, topicId: topic.id } },
    });
    if (!existing) {
      await prisma.progress.create({
        data: {
          userId,
          topicId: topic.id,
          status: "UNLOCKED",
          percent: 0,
          currentLevel: 1,
        },
      });
    } else if (existing.status === "LOCKED") {
      await prisma.progress.update({
        where: { id: existing.id },
        data: { status: "UNLOCKED" },
      });
    }
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      experienceLevel,
      onboardingCompleted: true,
    },
  });
}

export async function getUserProgressSummary(userId: string) {
  const [user, topics, progressRows, userBadges, allBadges, streakLogs] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          xp: true,
          level: true,
          currentStreak: true,
          longestStreak: true,
          onboardingCompleted: true,
          experienceLevel: true,
          soundEnabled: true,
        },
      }),
      prisma.topic.findMany({
        orderBy: [{ worldOrder: "asc" }, { order: "asc" }],
      }),
      prisma.progress.findMany({
        where: { userId },
        include: { topic: { select: { slug: true, title: true, world: true } } },
      }),
      prisma.userBadge.findMany({
        where: { userId },
        include: { badge: true },
        orderBy: { awardedAt: "desc" },
      }),
      prisma.badge.findMany({ orderBy: { createdAt: "asc" } }),
      prisma.streakLog.findMany({
        where: { userId },
        orderBy: { date: "desc" },
        take: 90,
      }),
    ]);

  if (!user) return null;

  const progressBySlug = new Map(progressRows.map((p) => [p.topic.slug, p]));
  const totalTopics = topics.length || 1;
  const completedCount = progressRows.filter(
    (p) => p.status === "COMPLETED" || p.status === "MASTERED"
  ).length;

  const totalAttempts = progressRows.reduce((s, p) => s + p.attemptsCount, 0);
  const totalCorrect = progressRows.reduce((s, p) => s + p.correctCount, 0);
  const totalTimeSec = progressRows.reduce((s, p) => s + p.timeSpentSec, 0);
  const accuracy =
    totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 100;

  const weakTopics = progressRows
    .filter(
      (p) =>
        p.attemptsCount >= 2 &&
        p.correctCount / Math.max(1, p.attemptsCount) < 0.7
    )
    .map((p) => ({
      slug: p.topic.slug,
      title: p.topic.title,
      accuracy: Math.round((p.correctCount / p.attemptsCount) * 100),
    }));

  const earnedIds = new Set(userBadges.map((ub) => ub.badgeId));

  return {
    user: {
      ...user,
      level: calculateUserLevel(user.xp),
    },
    overallPercent: Math.round((completedCount / totalTopics) * 100),
    completedTopicsCount: completedCount,
    totalTopicsCount: totalTopics,
    accuracy,
    totalTimeSec,
    weakTopics,
    topicProgress: topics.map((topic, index) => {
      const p = progressBySlug.get(topic.slug);
      const defaultStatus: TopicStatus = index === 0 ? "UNLOCKED" : "LOCKED";
      return {
        topicId: topic.id,
        slug: topic.slug,
        title: topic.title,
        world: topic.world,
        worldOrder: topic.worldOrder,
        order: topic.order,
        isDifficult: topic.isDifficult,
        status: p?.status ?? defaultStatus,
        percent: p?.percent ?? 0,
        currentLevel: p?.currentLevel ?? 1,
        xpEarned: p?.xpEarned ?? 0,
        timeSpentSec: p?.timeSpentSec ?? 0,
        attemptsCount: p?.attemptsCount ?? 0,
        correctCount: p?.correctCount ?? 0,
      };
    }),
    badges: allBadges.map((b) => ({
      id: b.id,
      slug: b.slug,
      name: b.name,
      description: b.description,
      icon: b.icon,
      earned: earnedIds.has(b.id),
      awardedAt:
        userBadges.find((ub) => ub.badgeId === b.id)?.awardedAt ?? null,
    })),
    activityHeatmap: streakLogs.map((log) => ({
      date: log.date.toISOString().slice(0, 10),
      xpEarned: log.xpEarned,
      lessons: log.lessons,
    })),
  };
}
