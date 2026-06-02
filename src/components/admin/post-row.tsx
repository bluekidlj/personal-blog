"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Post } from "@/types/content";
import type { Locale } from "@/lib/locales";
import { deletePostAction } from "@/app/admin/posts/actions";

export function PostRow({ post, language }: { post: Post; language: Locale }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  return (
    <tr className="border-t border-[var(--border)] transition-colors hover:bg-[var(--muted)]/50">
      <td className="px-3 py-2.5">
        <div className="font-medium">{post.frontmatter.title}</div>
        <div className="font-mono text-xs text-[var(--muted-foreground)]">{post.id}</div>
      </td>
      <td className="hidden px-3 py-2.5 text-[var(--muted-foreground)] sm:table-cell">
        {post.category}
      </td>
      <td className="hidden px-3 py-2.5 text-[var(--muted-foreground)] md:table-cell">
        {formatDate(post.frontmatter.date, language)}
      </td>
      <td className="px-3 py-2.5">
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/admin/posts/${post.id}?lang=${language}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
            aria-label="Edit"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Link>
          {confirming ? (
            <div className="flex items-center gap-1">
              <button
                onClick={() =>
                  startTransition(async () => {
                    await deletePostAction(language, post.id);
                    setConfirming(false);
                    router.refresh();
                  })
                }
                disabled={pending}
                className="rounded-md bg-red-500/10 px-2 py-0.5 text-xs text-red-500 hover:bg-red-500/20 disabled:opacity-50"
              >
                {pending ? "…" : "Confirm"}
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="rounded-md px-2 py-0.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted-foreground)] hover:bg-red-500/10 hover:text-red-500"
              aria-label="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
