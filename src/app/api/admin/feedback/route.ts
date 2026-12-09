import { NextResponse } from "next/server";
import { FeedbackStatus, FeedbackType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireStaffSession } from "@/lib/admin-auth";

export async function GET(request: Request) {
  const auth = await requireStaffSession();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const typeParam = searchParams.get("type");
    const statusParam = searchParams.get("status");
    const topicSlug = searchParams.get("topic");
    const q = searchParams.get("q")?.trim();
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");

    const where: Prisma.FeedbackWhereInput = {};

    if (
      typeParam &&
      ["BUG", "CONFUSING_EXPLANATION", "SUGGESTION", "WRONG_ANSWER", "OTHER"].includes(
        typeParam
      )
    ) {
      where.type = typeParam as FeedbackType;
    }

    if (
      statusParam &&
      ["OPEN", "IN_REVIEW", "RESOLVED"].includes(statusParam)
    ) {
      where.status = statusParam as FeedbackStatus;
    }

    if (topicSlug && topicSlug !== "ALL") {
      where.topic = { slug: topicSlug };
    }

    if (fromParam || toParam) {
      where.createdAt = {};
      if (fromParam) {
        const d = new Date(fromParam);
        if (!Number.isNaN(d.getTime())) where.createdAt.gte = d;
      }
      if (toParam) {
        const d = new Date(toParam);
        if (!Number.isNaN(d.getTime())) {
          d.setHours(23, 59, 59, 999);
          where.createdAt.lte = d;
        }
      }
    }

    if (q) {
      where.OR = [
        { message: { contains: q, mode: "insensitive" } },
        { internalNotes: { contains: q, mode: "insensitive" } },
        { user: { email: { contains: q, mode: "insensitive" } } },
        { user: { name: { contains: q, mode: "insensitive" } } },
        { topic: { title: { contains: q, mode: "insensitive" } } },
      ];
    }

    const feedbacks = await prisma.feedback.findMany({
      where,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 100,
      include: {
        user: { select: { id: true, name: true, email: true } },
        topic: { select: { id: true, slug: true, title: true } },
        replies: {
          orderBy: { createdAt: "asc" },
          include: {
            author: { select: { id: true, name: true, role: true } },
          },
        },
      },
    });

    return NextResponse.json({ feedbacks });
  } catch (error) {
    console.error("GET /api/admin/feedback error:", error);
    return NextResponse.json(
      { error: "Failed to load admin feedback inbox" },
      { status: 500 }
    );
  }
}
