import { getTranslations } from "next-intl/server";
import { getAllPosts, getAllCategories } from "@/lib/posts";
import { PostList } from "@/components/marketing/post-list";
import { CategoryPills } from "@/components/marketing/category-pills";
import type { Locale } from "@/lib/locales";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locales";

export default async function PostsPage({ params }: PageProps<"/[lang]/posts">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const t = await getTranslations({ locale, namespace: "posts" });

  const [posts, categories] = await Promise.all([
    getAllPosts(locale),
    getAllCategories(locale),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mb-8 text-[var(--muted-foreground)]">
        {posts.length} {posts.length === 1 ? "post" : "posts"}
      </p>
      {categories.length > 0 && (
        <div className="mb-8">
          <CategoryPills categories={categories} locale={locale} />
        </div>
      )}
      <PostList posts={posts} locale={locale} />
    </div>
  );
}
