import { notFound } from "next/navigation";
import { PostEditor } from "@/components/admin/post-editor";
import { getPost } from "@/lib/posts";
import { isLocale, type Locale } from "@/lib/locales";

export default async function EditPostPage({
  params,
  searchParams,
}: PageProps<"/admin/posts/[id]">) {
  const { id } = await params;
  const { lang } = await searchParams;
  const language: Locale = isLocale(String(lang)) ? (lang as Locale) : "zh";

  const decodedId = decodeURIComponent(id);
  const post = await getPost(language, decodedId);
  if (!post) notFound();

  return (
    <PostEditor
      mode="edit"
      initial={{
        id: post.id,
        language,
        title: post.frontmatter.title,
        date: post.frontmatter.date,
        category: post.category,
        tags: post.frontmatter.tags,
        summary: post.frontmatter.summary,
        coverImage: post.frontmatter.coverImage ?? "",
        draft: post.frontmatter.draft ?? false,
        content: post.content,
      }}
    />
  );
}
