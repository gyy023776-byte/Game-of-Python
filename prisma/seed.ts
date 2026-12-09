import { PrismaClient, GameType } from "@prisma/client";
import { CURRICULUM_TOPICS } from "../src/lib/curriculum";
import { SAMPLE_LESSONS } from "../src/lib/sample-lessons";
import {
  formatVideoTranscript,
  getVideoScriptBySlug,
} from "../src/lib/video-scripts";

const prisma = new PrismaClient();

const STARTER_BADGES = [
  {
    slug: "first-steps",
    name: "First Steps",
    description: "Completed your very first Python topic.",
    icon: "footprints",
    criteria: { type: "topics_completed", count: 1 },
  },
  {
    slug: "loop-master",
    name: "Loop Master",
    description: "Completed Loops (for, while) with confidence.",
    icon: "repeat",
    criteria: { type: "topic_slug", slug: "loops-for-while" },
  },
  {
    slug: "bug-squasher",
    name: "Bug Squasher",
    description: "Passed 5 challenges without giving up.",
    icon: "bug",
    criteria: { type: "attempts_passed", count: 5 },
  },
  {
    slug: "seven-day-streak",
    name: "7-Day Streak",
    description: "Practiced Python for 7 days in a row.",
    icon: "flame",
    criteria: { type: "streak_days", count: 7 },
  },
  {
    slug: "basics-champion",
    name: "Basics Champion",
    description: "Completed every topic in the Basics world.",
    icon: "trophy",
    criteria: { type: "world_completed", world: "Basics" },
  },
  {
    slug: "video-scholar",
    name: "Visual Scholar",
    description: "Watched 3 AI explainer videos on difficult topics.",
    icon: "video",
    criteria: { type: "videos_watched", count: 3 },
  },
];

async function main() {
  console.log("Seeding Game of Python curriculum...");

  for (const t of CURRICULUM_TOPICS) {
    const topic = await prisma.topic.upsert({
      where: { slug: t.slug },
      update: {
        title: t.title,
        world: t.world,
        worldOrder: t.worldOrder,
        order: t.order,
        description: t.description,
        isDifficult: t.isDifficult,
        estimatedMin: t.estimatedMin,
        xpReward: t.xpReward,
      },
      create: {
        slug: t.slug,
        title: t.title,
        world: t.world,
        worldOrder: t.worldOrder,
        order: t.order,
        description: t.description,
        isDifficult: t.isDifficult,
        estimatedMin: t.estimatedMin,
        xpReward: t.xpReward,
      },
    });

    const sample = SAMPLE_LESSONS.find((l) => l.topicSlug === t.slug);
    if (sample) {
      const lesson = await prisma.lesson.upsert({
        where: {
          topicId_order: {
            topicId: topic.id,
            order: 1,
          },
        },
        update: {
          title: sample.title,
          explanation: sample.explanation,
        },
        create: {
          topicId: topic.id,
          order: 1,
          title: sample.title,
          explanation: sample.explanation,
        },
      });

      for (const lvl of sample.levels) {
        await prisma.level.upsert({
          where: {
            lessonId_levelNumber: {
              lessonId: lesson.id,
              levelNumber: lvl.levelNumber,
            },
          },
          update: {
            title: lvl.title,
            prompt: lvl.prompt,
            gameType: lvl.gameType as GameType,
            difficulty: lvl.difficulty,
            starterCode: lvl.starterCode ?? null,
            solutionCode: lvl.solutionCode ?? null,
            config: lvl.config as object,
            hints: lvl.hints,
            xpReward: lvl.xpReward,
          },
          create: {
            lessonId: lesson.id,
            levelNumber: lvl.levelNumber,
            title: lvl.title,
            prompt: lvl.prompt,
            gameType: lvl.gameType as GameType,
            difficulty: lvl.difficulty,
            starterCode: lvl.starterCode ?? null,
            solutionCode: lvl.solutionCode ?? null,
            config: lvl.config as object,
            hints: lvl.hints,
            xpReward: lvl.xpReward,
          },
        });
      }
    } else {
      await prisma.lesson.upsert({
        where: {
          topicId_order: {
            topicId: topic.id,
            order: 1,
          },
        },
        update: {},
        create: {
          topicId: topic.id,
          order: 1,
          title: `${t.title} Essentials`,
          explanation: `${t.description} Interactive mini-games for this topic are ready to be authored or unlocked in upcoming phases.`,
        },
      });
    }

    if (t.isDifficult) {
      const videoSpec = getVideoScriptBySlug(t.slug);
      await prisma.video.upsert({
        where: { topicId: topic.id },
        update: {
          title: videoSpec?.title ?? `Visual Guide: ${t.title}`,
          provider: videoSpec?.provider ?? "youtube",
          embedUrl:
            videoSpec?.embedUrl ?? "https://www.youtube.com/embed/rfscVS0vtbw",
          durationSec: videoSpec?.durationSec ?? 180,
          transcript: videoSpec
            ? formatVideoTranscript(videoSpec)
            : `AI Explainer script for ${t.title}.`,
          script: videoSpec ? (videoSpec.sections as unknown as object) : undefined,
        },
        create: {
          topicId: topic.id,
          title: videoSpec?.title ?? `Visual Guide: ${t.title}`,
          provider: videoSpec?.provider ?? "youtube",
          embedUrl:
            videoSpec?.embedUrl ?? "https://www.youtube.com/embed/rfscVS0vtbw",
          durationSec: videoSpec?.durationSec ?? 180,
          transcript: videoSpec
            ? formatVideoTranscript(videoSpec)
            : `AI Explainer script for ${t.title}.`,
          script: videoSpec ? (videoSpec.sections as unknown as object) : undefined,
        },
      });
    }
  }

  for (const badge of STARTER_BADGES) {
    await prisma.badge.upsert({
      where: { slug: badge.slug },
      update: {
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        criteria: badge.criteria,
      },
      create: badge,
    });
  }

  console.log(
    `Seeded ${CURRICULUM_TOPICS.length} topics, ${SAMPLE_LESSONS.length} rich multi-level lessons, and ${STARTER_BADGES.length} badges.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
