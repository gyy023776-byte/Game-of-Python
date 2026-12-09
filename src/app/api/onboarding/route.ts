import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { onboardingSchema } from "@/lib/validations/progress";
import { applyOnboardingForUser } from "@/lib/progress-service";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = onboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid experience level" },
        { status: 400 }
      );
    }

    await applyOnboardingForUser(session.user.id, parsed.data.experienceLevel);

    return NextResponse.json({
      ok: true,
      experienceLevel: parsed.data.experienceLevel,
    });
  } catch (error) {
    console.error("POST /api/onboarding error:", error);
    return NextResponse.json(
      { error: "Failed to save onboarding preference" },
      { status: 500 }
    );
  }
}
