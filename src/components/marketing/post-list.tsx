import { PostCard } from "./post-card";
import type { Post } from "@/types/content";
import type { Locale } from "@/lib/locales";
import { getTranslations } from "next-intl/server";

export async function PostList({
  posts,
  locale,
  emptyMessage,
}: {
  posts: Post[];
  locale: Locale;
  emptyMessage?: string;
}) {
  const t = await getTranslations("posts");
  if (posts.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-[var(--border)] p-12 text-center text-[var(--muted-foreground)]">
        {emptyMessage ?? t("empty")}
      </p>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} locale={locale} />
      ))}
    </div>
  );
}
