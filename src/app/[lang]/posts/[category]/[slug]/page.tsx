import { notFound } from "next/navigation";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Calendar, Tag, FolderOpen } from "lucide-react";
import { getPost } from "@/lib/posts";
import { renderMarkdown, rewriteHtmlImageUrls } from "@/lib/markdown";
import { MarkdownRenderer } from "@/components/markdown/markdown-renderer";
import { formatDate } from "@/lib/utils";
import { isLocale, type Locale } from "@/lib/locales";

export async function generateMetadata({ params }: PageProps<"/[lang]/posts/[category]/[slug]">) {
  const { lang, category, slug } = await params;
  if (!isLocale(lang)) return {};
  const locale = lang as Locale;
  const post = await getPost(locale, `${category}/${slug}`);
  if (!post) return {};
  return {
    title: post.frontmatter.title,
    description: post.frontmatter.summary || post.excerpt,
    openGraph: {
      type: "article",
      title: post.frontmatter.title,
      description: post.frontmatter.summary || post.excerpt,
      publishedTime: post.frontmatter.date,
      tags: post.frontmatter.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.frontmatter.title,
      description: post.frontmatter.summary || post.excerpt,
    },
  };
}

export default async function PostPage({ params }: PageProps<"/[lang]/posts/[category]/[slug]">) {
  const { lang, category, slug } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const id = `${category}/${slug}`;
  const post = await getPost(locale, id);
  if (!post) notFound();

  const t = await getTranslations({ locale, namespace: "posts" });
  let html = await renderMarkdown(post.content);
  // Images in posts use paths like `images/2026-06/foo.png`.
  // Storage URLs are public, so we leave them as-is for now; the markdown should
  // already contain the public URL because the admin stores the absolute URL after upload.
  html = rewriteHtmlImageUrls(html, (src) => src);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="mb-10">
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--muted-foreground)]">
          <Link
            href={`/${locale}/category/${encodeURIComponent(post.category)}`}
            className="inline-flex items-center gap-1 hover:text-[var(--accent)]"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            {post.category}
          </Link>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(post.frontmatter.date, locale)}
          </span>
        </div>
        <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {post.frontmatter.title}
        </h1>
        {post.frontmatter.summary && (
          <p className="mt-3 text-pretty text-lg text-[var(--muted-foreground)]">
            {post.frontmatter.summary}
          </p>
        )}
        {post.frontmatter.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <Tag className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
            {post.frontmatter.tags.map((tag) => (
              <Link
                key={tag}
                href={`/${locale}/tag/${encodeURIComponent(tag)}`}
                className="rounded-full border border-[var(--border)] px-2.5 py-0.5 text-xs text-[var(--muted-foreground)] transition-colors hover:text-[var(--accent)]"
              >
                {tag}
              </Link>
            ))}
          </div>
        )}
      </header>
      <MarkdownRenderer html={html} />
      <footer className="mt-12 border-t border-[var(--border)] pt-6 text-sm text-[var(--muted-foreground)]">
        <Link href={`/${locale}/posts`} className="hover:text-[var(--accent)]">
          ← {t("title")}
        </Link>
      </footer>
    </article>
  );
}
