import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getPostsByCategory, getAllCategories } from "@/lib/posts";
import { PostList } from "@/components/marketing/post-list";
import { CategoryPills } from "@/components/marketing/category-pills";
import { isLocale, type Locale } from "@/lib/locales";

export async function generateMetadata({ params }: PageProps<"/[lang]/category/[category]">) {
  const { lang, category } = await params;
  return { title: category };
}

export default async function CategoryPage({ params }: PageProps<"/[lang]/category/[category]">) {
  const { lang, category } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const t = await getTranslations({ locale, namespace: "posts" });

  const decodedCategory = decodeURIComponent(category);
  const [posts, categories] = await Promise.all([
    getPostsByCategory(locale, decodedCategory),
    getAllCategories(locale),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight">
        {t("byCategory", { category: decodedCategory })}
      </h1>
      <p className="mb-8 text-[var(--muted-foreground)]">
        {posts.length} {posts.length === 1 ? "post" : "posts"}
      </p>
      <div className="mb-8">
        <CategoryPills categories={categories} locale={locale} active={decodedCategory} />
      </div>
      <PostList posts={posts} locale={locale} />
    </div>
  );
}
