import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffSession } from "@/lib/admin-auth";
import { sanitizePlainText, verifySameOrigin } from "@/lib/sanitize";
import { adminUpdateFeedbackSchema } from "@/lib/validations/feedback";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const auth = await requireStaffSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  try {
    const body = await request.json();
    const parsed = adminUpdateFeedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update payload" },
        { status: 400 }
      );
    }

    const existing = await prisma.feedback.findUnique({
      where: { id },
      include: { topic: { select: { title: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Feedback not found" }, { status: 404 });
    }

    const { status, priority, internalNotes, replyMessage } = parsed.data;

    const updated = await prisma.feedback.update({
      where: { id },
      data: {
        status: status ?? existing.status,
        priority: priority ?? existing.priority,
        internalNotes:
          internalNotes !== undefined
            ? sanitizePlainText(internalNotes, 3000)
            : existing.internalNotes,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        topic: { select: { id: true, slug: true, title: true } },
        replies: {
          orderBy: { createdAt: "asc" },
          include: { author: { select: { id: true, name: true, role: true } } },
        },
      },
    });

    if (replyMessage) {
      await prisma.feedbackReply.create({
        data: {
          feedbackId: id,
          authorId: auth.userId,
          message: sanitizePlainText(replyMessage, 2000),
        },
      });
    }

    // Notify student when resolved or replied to
    if (existing.userId) {
      const statusChangedToResolved =
        status === "RESOLVED" && existing.status !== "RESOLVED";
      if (statusChangedToResolved || replyMessage) {
        const topicLabel = existing.topic?.title ?? "your feedback";
        await prisma.notification.create({
          data: {
            userId: existing.userId,
            title: statusChangedToResolved
              ? `Feedback Resolved (${topicLabel})`
              : `New Reply on Your Feedback`,
            body: replyMessage
              ? sanitizePlainText(replyMessage, 240)
              : `Your feedback regarding ${topicLabel} has been marked Resolved.`,
            link: "/feedback",
          },
        });
      }
    }

    const refreshed = await prisma.feedback.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        topic: { select: { id: true, slug: true, title: true } },
        replies: {
          orderBy: { createdAt: "asc" },
          include: { author: { select: { id: true, name: true, role: true } } },
        },
      },
    });

    return NextResponse.json({ feedback: refreshed ?? updated });
  } catch (error) {
    console.error("PATCH /api/admin/feedback/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update feedback" },
      { status: 500 }
    );
  }
}
