import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getPostsByTag } from "@/lib/posts";
import { PostList } from "@/components/marketing/post-list";
import { isLocale, type Locale } from "@/lib/locales";

export default async function TagPage({ params }: PageProps<"/[lang]/tag/[tag]">) {
  const { lang, tag } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const t = await getTranslations({ locale, namespace: "posts" });

  const decodedTag = decodeURIComponent(tag);
  const posts = await getPostsByTag(locale, decodedTag);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight">
        {t("byTag", { tag: decodedTag })}
      </h1>
      <p className="mb-8 text-[var(--muted-foreground)]">
        {posts.length} {posts.length === 1 ? "post" : "posts"}
      </p>
      <PostList posts={posts} locale={locale} />
    </div>
  );
}
