import Link from "next/link";
import { Plus } from "lucide-react";
import { getAllPosts } from "@/lib/posts";
import { locales, localeLabels, type Locale } from "@/lib/locales";
import { PostRow } from "@/components/admin/post-row";

export default async function PostsListPage() {
  const all = await Promise.all(
    locales.map(async (l) => ({ lang: l as Locale, posts: await getAllPosts(l) })),
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Posts</h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            {all.reduce((s, g) => s + g.posts.length, 0)} posts total
          </p>
        </div>
        <Link
          href="/admin/posts/new"
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 text-sm font-medium text-[var(--accent-foreground)] transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New post
        </Link>
      </div>

      {all.every((g) => g.posts.length === 0) ? (
        <p className="rounded-lg border border-dashed border-[var(--border)] p-12 text-center text-[var(--muted-foreground)]">
          No posts yet. Click &quot;New post&quot; to write your first one.
        </p>
      ) : (
        <div className="space-y-6">
          {all.map((group) =>
            group.posts.length === 0 ? null : (
              <section key={group.lang}>
                <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
                  {localeLabels[group.lang]} ({group.posts.length})
                </h2>
                <div className="overflow-hidden rounded-lg border border-[var(--border)]">
                  <table className="w-full text-sm">
                    <thead className="bg-[var(--muted)] text-left text-xs text-[var(--muted-foreground)]">
                      <tr>
                        <th className="px-3 py-2 font-medium">Title</th>
                        <th className="hidden px-3 py-2 font-medium sm:table-cell">Category</th>
                        <th className="hidden px-3 py-2 font-medium md:table-cell">Date</th>
                        <th className="px-3 py-2 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.posts.map((post) => (
                        <PostRow key={`${group.lang}:${post.id}`} post={post} language={group.lang} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ),
          )}
        </div>
      )}
    </div>
  );
}
