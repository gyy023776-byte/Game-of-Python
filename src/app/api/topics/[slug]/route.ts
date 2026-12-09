import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CURRICULUM_TOPICS } from "@/lib/curriculum";
import { getSampleLessonBySlug } from "@/lib/sample-lessons";
import { formatVideoTranscript, getVideoScriptBySlug } from "@/lib/video-scripts";

function buildFallbackTopic(slug: string) {
  const staticTopic = CURRICULUM_TOPICS.find((t) => t.slug === slug);
  if (!staticTopic) return null;
  const sample = getSampleLessonBySlug(slug);
  const videoSpec = staticTopic.isDifficult ? getVideoScriptBySlug(slug) : undefined;
  return {
    ...staticTopic,
    lessons: sample
      ? [
          {
            id: `sample-${slug}`,
            title: sample.title,
            explanation: sample.explanation,
            levels: sample.levels,
          },
        ]
      : [],
    video: videoSpec
      ? {
          id: `video-${slug}`,
          title: videoSpec.title,
          provider: videoSpec.provider,
          embedUrl: videoSpec.embedUrl,
          durationSec: videoSpec.durationSec,
          transcript: formatVideoTranscript(videoSpec),
          script: videoSpec.sections,
        }
      : null,
  };
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    const session = await getServerSession(authOptions);
    const topic = await prisma.topic.findUnique({
      where: { slug },
      include: {
        lessons: {
          orderBy: { order: "asc" },
          include: {
            levels: {
              orderBy: { levelNumber: "asc" },
              select: {
                id: true,
                levelNumber: true,
                title: true,
                prompt: true,
                gameType: true,
                difficulty: true,
                starterCode: true,
                solutionCode: true,
                config: true,
                hints: true,
                xpReward: true,
              },
            },
          },
        },
        video: true,
      },
    });

    if (!topic) {
      const fallback = buildFallbackTopic(slug);
      if (!fallback) {
        return NextResponse.json({ error: "Topic not found" }, { status: 404 });
      }
      return NextResponse.json({ topic: fallback, progress: null });
    }

    let progress = null;
    if (session?.user?.id) {
      progress = await prisma.progress.findUnique({
        where: {
          userId_topicId: { userId: session.user.id, topicId: topic.id },
        },
      });
    }

    return NextResponse.json({ topic, progress });
  } catch (error) {
    console.warn("Topic fetch fallback:", error);
    const fallback = buildFallbackTopic(slug);
    if (!fallback) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }
    return NextResponse.json({ topic: fallback, progress: null });
  }
}
