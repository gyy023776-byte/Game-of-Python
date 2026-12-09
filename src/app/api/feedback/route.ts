import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  getClientIp,
  sanitizePlainText,
  sanitizeScreenshotUrl,
  verifySameOrigin,
} from "@/lib/sanitize";
import { createFeedbackSchema } from "@/lib/validations/feedback";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  const { searchParams } = new URL(request.url);
  const guestIdsParam = searchParams.get("ids");

  try {
    if (session?.user?.id) {
      const items = await prisma.feedback.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          type: true,
          status: true,
          message: true,
          levelNumber: true,
          createdAt: true,
          updatedAt: true,
          topic: { select: { slug: true, title: true } },
          replies: {
            orderBy: { createdAt: "asc" },
            select: {
              id: true,
              message: true,
              createdAt: true,
              author: { select: { name: true, role: true } },
            },
          },
        },
      });
      return NextResponse.json({ feedbacks: items });
    }

    if (guestIdsParam) {
      const ids = guestIdsParam
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean)
        .slice(0, 20);

      if (ids.length === 0) {
        return NextResponse.json({ feedbacks: [] });
      }

      const items = await prisma.feedback.findMany({
        where: { id: { in: ids }, userId: null },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          type: true,
          status: true,
          message: true,
          levelNumber: true,
          createdAt: true,
          updatedAt: true,
          topic: { select: { slug: true, title: true } },
          replies: {
            orderBy: { createdAt: "asc" },
            select: {
              id: true,
              message: true,
              createdAt: true,
              author: { select: { name: true, role: true } },
            },
          },
        },
      });
      return NextResponse.json({ feedbacks: items });
    }

    return NextResponse.json({ feedbacks: [] });
  } catch (error) {
    console.error("GET /api/feedback error:", error);
    return NextResponse.json(
      { error: "Failed to load feedback history" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const session = await getServerSession(authOptions);
  const rateKey = session?.user?.id
    ? `feedback:user:${session.user.id}`
    : `feedback:ip:${getClientIp(request)}`;

  const rate = checkRateLimit(rateKey, 5, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `You're submitting feedback quickly! Please wait ${rate.retryAfterSec}s before sending another.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    );
  }

  try {
    const body = await request.json();
    const parsed = createFeedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid feedback form" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    let topicId: string | null = null;
    if (data.topicSlug) {
      const topic = await prisma.topic.findUnique({
        where: { slug: data.topicSlug },
        select: { id: true },
      });
      topicId = topic?.id ?? null;
    }

    const safeScreenshot = sanitizeScreenshotUrl(data.screenshotUrl);

    const feedback = await prisma.feedback.create({
      data: {
        userId: session?.user?.id ?? null,
        guestEmail: data.guestEmail ? data.guestEmail.toLowerCase() : null,
        topicId,
        levelNumber: data.levelNumber ?? null,
        type: data.type,
        message: sanitizePlainText(data.message, 3000),
        screenshotUrl: safeScreenshot,
        userCode: data.userCode ? data.userCode.slice(0, 10000) : null,
        browserInfo: data.browserInfo
          ? sanitizePlainText(data.browserInfo, 500)
          : null,
      },
      select: {
        id: true,
        type: true,
        status: true,
        message: true,
        levelNumber: true,
        createdAt: true,
        topic: { select: { slug: true, title: true } },
      },
    });

    return NextResponse.json({ feedback }, { status: 201 });
  } catch (error) {
    console.error("POST /api/feedback error:", error);
    return NextResponse.json(
      { error: "Could not submit feedback right now." },
      { status: 500 }
    );
  }
}
