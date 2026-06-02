import Link from "next/link";
import { Plus, FileText, Image as ImageIcon, UserCircle } from "lucide-react";
import { getAllPosts } from "@/lib/posts";
import { locales } from "@/lib/locales";

export default async function AdminDashboard() {
  const counts = await Promise.all(
    locales.map(async (l) => ({ lang: l, count: (await getAllPosts(l)).length })),
  );
  const total = counts.reduce((s, c) => s + c.count, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          {total} {total === 1 ? "post" : "posts"} total · {counts.map((c) => `${c.lang}: ${c.count}`).join(" · ")}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ActionCard
          href="/admin/posts/new"
          icon={<Plus className="h-5 w-5" />}
          title="New post"
          description="Write a new article in Markdown"
        />
        <ActionCard
          href="/admin/posts"
          icon={<FileText className="h-5 w-5" />}
          title="All posts"
          description="Browse, edit, and delete articles"
        />
        <ActionCard
          href="/admin/resume"
          icon={<UserCircle className="h-5 w-5" />}
          title="Resume"
          description="Edit your resume (zh / en)"
        />
        <ActionCard
          href="/admin/images"
          icon={<ImageIcon className="h-5 w-5" />}
          title="Images"
          description="Upload and manage image assets"
        />
      </div>
    </div>
  );
}

function ActionCard({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 transition-colors hover:border-[var(--accent)]/40"
    >
      <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-[var(--muted)] text-[var(--accent)]">
        {icon}
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">{description}</p>
    </Link>
  );
}
