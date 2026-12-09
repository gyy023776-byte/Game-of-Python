import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

export type StaffRole = "ADMIN" | "EDITOR";

export function isStaffRole(role: string | undefined | null): role is StaffRole {
  return role === "ADMIN" || role === "EDITOR";
}

export async function requireStaffSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (!isStaffRole(session.user.role)) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Forbidden: Admin or Editor access required" },
        { status: 403 }
      ),
    };
  }
  return {
    ok: true as const,
    userId: session.user.id,
    role: session.user.role,
  };
}
