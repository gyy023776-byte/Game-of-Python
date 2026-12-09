import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const badges = await prisma.badge.findMany({
      orderBy: { createdAt: "asc" },
    });

    let earnedIds = new Set<string>();
    const awardedAtMap = new Map<string, Date>();

    if (session?.user?.id) {
      const userBadges = await prisma.userBadge.findMany({
        where: { userId: session.user.id },
      });
      earnedIds = new Set(userBadges.map((ub) => ub.badgeId));
      for (const ub of userBadges) {
        awardedAtMap.set(ub.badgeId, ub.awardedAt);
      }
    }

    return NextResponse.json({
      badges: badges.map((b) => ({
        id: b.id,
        slug: b.slug,
        name: b.name,
        description: b.description,
        icon: b.icon,
        earned: earnedIds.has(b.id),
        awardedAt: awardedAtMap.get(b.id) ?? null,
      })),
    });
  } catch (error) {
    console.error("GET /api/badges error:", error);
    return NextResponse.json({ badges: [] });
  }
}
