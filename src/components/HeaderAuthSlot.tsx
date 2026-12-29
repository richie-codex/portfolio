// Server component wrapped in Suspense to read the active user or admin session for the navbar
import Link from "next/link";
import { getAdminSession, getUserSession } from "@/lib/auth";

export async function HeaderAuthSlot() {
  const [user, admin] = await Promise.all([getUserSession(), getAdminSession()]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {user ? (
        <Link
          href="/portal"
          className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-[#15803D] transition hover:bg-slate-100"
        >
          Portal: {user.name.split(" ")[0]}
        </Link>
      ) : (
        <>
          <Link
            href="/login"
            className="rounded-md border border-white/40 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="inline-flex min-h-[38px] items-center rounded-md bg-[#F97316] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#EA580C]"
          >
            Create Account
          </Link>
        </>
      )}

      {admin && (
        <Link
          href="/admin"
          className="rounded-md border border-[#F97316] px-3 py-1.5 text-xs font-semibold text-[#F97316] transition hover:bg-[#F97316] hover:text-white"
        >
          Admin
        </Link>
      )}
    </div>
  );
}
