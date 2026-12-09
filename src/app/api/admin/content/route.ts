import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireStaffSession } from "@/lib/admin-auth";
import { sanitizeEmbedUrl, sanitizePlainText, verifySameOrigin } from "@/lib/sanitize";
import {
  adminDeleteLevelSchema,
  adminUpdateLessonSchema,
  adminUpsertLevelSchema,
  adminUpsertVideoSchema,
} from "@/lib/validations/admin";

export async function GET() {
  const auth = await requireStaffSession();
  if (!auth.ok) return auth.response;

  try {
    const topics = await prisma.topic.findMany({
      orderBy: [{ worldOrder: "asc" }, { order: "asc" }],
      include: {
        lessons: {
          orderBy: { order: "asc" },
          include: {
            levels: { orderBy: { levelNumber: "asc" } },
          },
        },
        video: true,
      },
    });

    return NextResponse.json({ topics });
  } catch (error) {
    console.error("GET /api/admin/content error:", error);
    return NextResponse.json(
      { error: "Failed to load CMS content" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const auth = await requireStaffSession();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    if (body?.kind === "lesson") {
      const parsed = adminUpdateLessonSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid lesson update" },
          { status: 400 }
        );
      }

      const lesson = await prisma.lesson.update({
        where: { id: parsed.data.lessonId },
        data: {
          title: sanitizePlainText(parsed.data.title, 120),
          explanation: sanitizePlainText(parsed.data.explanation, 1500),
        },
      });
      return NextResponse.json({ lesson });
    }

    if (body?.kind === "level") {
      const parsed = adminUpsertLevelSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid level payload" },
          { status: 400 }
        );
      }

      const d = parsed.data;
      const payload = {
        title: sanitizePlainText(d.title, 120),
        prompt: sanitizePlainText(d.prompt, 1500),
        gameType: d.gameType,
        difficulty: d.difficulty,
        starterCode: d.starterCode ?? null,
        solutionCode: d.solutionCode ?? null,
        config: d.config as Prisma.InputJsonValue,
        hints: d.hints.map((h) => sanitizePlainText(h, 400)) as Prisma.InputJsonValue,
        xpReward: d.xpReward,
      };

      const level = d.levelId
        ? await prisma.level.update({
            where: { id: d.levelId },
            data: { ...payload, levelNumber: d.levelNumber },
          })
        : await prisma.level.upsert({
            where: {
              lessonId_levelNumber: {
                lessonId: d.lessonId,
                levelNumber: d.levelNumber,
              },
            },
            update: payload,
            create: {
              ...payload,
              lessonId: d.lessonId,
              levelNumber: d.levelNumber,
            },
          });

      return NextResponse.json({ level });
    }

    if (body?.kind === "video") {
      const parsed = adminUpsertVideoSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid video payload" },
          { status: 400 }
        );
      }

      const safeUrl = sanitizeEmbedUrl(parsed.data.embedUrl);
      if (!safeUrl) {
        return NextResponse.json(
          { error: "Video embedUrl must use HTTPS." },
          { status: 400 }
        );
      }

      const video = await prisma.video.upsert({
        where: { topicId: parsed.data.topicId },
        update: {
          title: sanitizePlainText(parsed.data.title, 140),
          provider: parsed.data.provider,
          embedUrl: safeUrl,
          durationSec: parsed.data.durationSec,
          transcript: sanitizePlainText(parsed.data.transcript, 20000),
        },
        create: {
          topicId: parsed.data.topicId,
          title: sanitizePlainText(parsed.data.title, 140),
          provider: parsed.data.provider,
          embedUrl: safeUrl,
          durationSec: parsed.data.durationSec,
          transcript: sanitizePlainText(parsed.data.transcript, 20000),
        },
      });

      return NextResponse.json({ video });
    }

    return NextResponse.json({ error: "Unsupported content kind" }, { status: 400 });
  } catch (error) {
    console.error("POST /api/admin/content error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const auth = await requireStaffSession();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = adminDeleteLevelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid delete payload" }, { status: 400 });
    }

    await prisma.level.delete({ where: { id: parsed.data.id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/content error:", error);
    return NextResponse.json(
      { error: "Failed to delete level" },
      { status: 500 }
    );
  }
}
