import { getTranslations, getMessages } from "next-intl/server";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/lib/locales";
import { getRecentPosts, getPostCount } from "@/lib/posts";
import { PostCard } from "@/components/marketing/post-card";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  const locale = lang as Locale;
  const t = await getTranslations({ locale, namespace: "home" });
  const tSite = await getTranslations({ locale, namespace: "site" });
  const messages = await getMessages();

  const siteName = (messages as { site?: { name?: string } }).site?.name ?? "Blog";
  const [recent, totalCount] = await Promise.all([
    getRecentPosts(locale, 6),
    getPostCount(locale),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <section className="mb-20 sm:mb-28">
        <p className="mb-3 text-sm font-medium text-[var(--accent)]">
          {siteName}
        </p>
        <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
          {t("heroTitle", { name: siteName })}
        </h1>
        <p className="mt-4 max-w-2xl text-pretty text-lg text-[var(--muted-foreground)]">
          {t("heroSubtitle")}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={`/${locale}/resume`}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-[var(--accent-foreground)] transition-opacity hover:opacity-90"
          >
            {t("viewResume")}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={`/${locale}/posts`}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--card)] px-4 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
          >
            {t("browsePosts")}
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">
            {t("recentPosts")}
          </h2>
          {totalCount > recent.length && (
            <Link
              href={`/${locale}/posts`}
              className="text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
            >
              {tSite("name")} →
            </Link>
          )}
        </div>
        {recent.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--border)] p-8 text-center text-[var(--muted-foreground)]">
            {locale === "zh" ? "还没有文章，去后台发布第一篇吧。" : "No posts yet. Head to the admin to publish your first one."}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {recent.map((post) => (
              <PostCard key={post.id} post={post} locale={locale} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
