import Link from "next/link";
import { Calendar } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Post } from "@/types/content";
import type { Locale } from "@/lib/locales";

export function PostCard({ post, locale }: { post: Post; locale: Locale }) {
  return (
    <Link
      href={`/${locale}/posts/${post.id}`}
      className="group flex flex-col rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 transition-colors hover:border-[var(--accent)]/40 hover:bg-[var(--card)]"
    >
      <div className="mb-3 flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
        <span className="rounded-full border border-[var(--border)] px-2 py-0.5 font-medium uppercase tracking-wide">
          {post.category}
        </span>
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {formatDate(post.frontmatter.date, locale)}
        </span>
      </div>
      <h3 className="mb-2 text-lg font-semibold leading-snug tracking-tight group-hover:text-[var(--accent)]">
        {post.frontmatter.title}
      </h3>
      <p className="line-clamp-2 text-sm text-[var(--muted-foreground)]">
        {post.excerpt}
      </p>
    </Link>
  );
}
