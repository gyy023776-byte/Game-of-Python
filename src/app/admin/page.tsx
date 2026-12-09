import React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { isStaffRole } from "@/lib/admin-auth";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata = {
  title: "Admin Panel — Game of Python",
};

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  if (!isStaffRole(session.user.role)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Access Restricted
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          This area requires an <strong>Admin</strong> or <strong>Editor</strong> account.
        </p>
        <Link
          href="/topics"
          className="mt-5 inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Topic Map
        </Link>
      </div>
    );
  }

  return <AdminDashboard role={session.user.role} />;
}
