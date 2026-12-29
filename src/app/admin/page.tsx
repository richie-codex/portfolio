// Protected Admin Dashboard entry verifying session cookie before loading admin tools
import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

async function AdminGuard() {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }
  return <AdminDashboardClient />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-slate-600">
          Verifying admin access...
        </div>
      }
    >
      <AdminGuard />
    </Suspense>
  );
}
