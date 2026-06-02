import { Suspense } from "react";
import Link from "next/link";
import { FileText, Image as ImageIcon, UserCircle, LogOut } from "lucide-react";
import { logoutAction } from "./actions";
import { NavLink } from "@/components/admin/nav-link";
import { env } from "@/lib/env";

export const metadata = { title: "Admin" };

// Note: the auth gate lives in src/proxy.ts. We skip a redundant cookies()
// check here so the admin shell can stay static-eligible.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_80%,transparent)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/admin" className="font-semibold tracking-tight">
            admin{" "}
            <span className="text-[var(--muted-foreground)]">
              / {env.SITE_PASSWORD ? "online" : "no password set"}
            </span>
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--card)] px-3 text-xs text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          </form>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 md:grid-cols-[180px_1fr]">
        <aside className="md:sticky md:top-20 md:self-start">
          <nav className="flex flex-row gap-1 overflow-x-auto md:flex-col">
            <NavLink href="/admin" label="Dashboard" icon={<FileText className="h-4 w-4" />} />
            <NavLink href="/admin/posts" label="Posts" icon={<FileText className="h-4 w-4" />} />
            <NavLink href="/admin/resume" label="Resume" icon={<UserCircle className="h-4 w-4" />} />
            <NavLink href="/admin/images" label="Images" icon={<ImageIcon className="h-4 w-4" />} />
          </nav>
        </aside>
        <main>
          <Suspense>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}
