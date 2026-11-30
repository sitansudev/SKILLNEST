import Link from "next/link";
import Logo from "@/components/Logo";
import SignOutButton from "@/components/SignOutButton";
import { getCurrentUser } from "@/lib/session";

const linkClass = "text-sm text-slate-200 hover:text-white";

export default async function Header() {
  const user = await getCurrentUser().catch(() => null);
  return (
    <header className="bg-navy-900">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4">
        <Logo />
        <nav aria-label="Main" className="flex flex-wrap items-center gap-5">
          <Link href="/resources" className={linkClass}>Browse</Link>
          {user && <Link href="/dashboard" className={linkClass}>Dashboard</Link>}
          {user && <Link href="/mentor" className={linkClass}>Mentor</Link>}
          {user?.role === "ADMIN" && <Link href="/admin" className={linkClass}>Admin</Link>}
          {user ? (
            <SignOutButton />
          ) : (
            <>
              <Link href="/login" className={linkClass}>Log in</Link>
              <Link href="/signup" className="rounded bg-brand px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-dark">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
