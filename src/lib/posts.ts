import "server-only";
import { revalidateTag } from "next/cache";
import { getStorage } from "@/lib/storage";
import { parseMarkdown, serializeMarkdown } from "@/lib/frontmatter";
import { extractExcerpt } from "@/lib/markdown";
import type { Post, PostWithContent } from "@/types/content";
import type { Locale } from "@/lib/locales";
import { z } from "zod";

const POSTS_PREFIX = (lang: string) => `posts/${lang}/`;

function pathToId(pathname: string): string {
  return pathname
    .replace(/^posts\/[^/]+\//, "")
    .replace(/\.md$/, "");
}

function idToPath(lang: Locale, id: string): string {
  return `${POSTS_PREFIX(lang)}${id}.md`;
}

export async function getPostSlugs(lang: Locale): Promise<string[]> {
  const storage = getStorage();
  const items = await storage.list(POSTS_PREFIX(lang));
  return items
    .filter((i) => i.pathname.endsWith(".md"))
    .map((i) => pathToId(i.pathname));
}

export async function getPost(lang: Locale, id: string): Promise<PostWithContent | null> {
  const storage = getStorage();
  const raw = await storage.getText(idToPath(lang, id));
  if (raw == null) return null;
  const { data, content } = parseMarkdown(raw);
  const [category, ...rest] = id.split("/");
  return {
    id,
    slug: rest.join("/") || id,
    category: data.category ?? category ?? "uncategorized",
    language: lang,
    frontmatter: data,
    content,
    excerpt: data.summary || extractExcerpt(content, 200),
  };
}

export async function getAllPosts(lang: Locale): Promise<Post[]> {
  const ids = await getPostSlugs(lang);
  const posts = await Promise.all(ids.map((id) => getPost(lang, id)));
  return posts
    .filter((p): p is PostWithContent => p != null)
    .filter((p) => !p.frontmatter.draft)
    .map(({ content: _content, ...rest }) => rest)
    .sort((a, b) => (a.frontmatter.date < b.frontmatter.date ? 1 : -1));
}

export async function getRecentPosts(lang: Locale, limit: number): Promise<Post[]> {
  const all = await getAllPosts(lang);
  return all.slice(0, limit);
}

export async function getPostCount(lang: Locale): Promise<number> {
  const all = await getAllPosts(lang);
  return all.length;
}

export async function getPostsByCategory(lang: Locale, category: string): Promise<Post[]> {
  const all = await getAllPosts(lang);
  return all.filter((p) => p.category === category);
}

export async function getPostsByTag(lang: Locale, tag: string): Promise<Post[]> {
  const all = await getAllPosts(lang);
  return all.filter((p) => p.frontmatter.tags.includes(tag));
}

export async function getAllCategories(lang: Locale): Promise<{ category: string; count: number }[]> {
  const all = await getAllPosts(lang);
  const map = new Map<string, number>();
  for (const p of all) {
    map.set(p.category, (map.get(p.category) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);
}

export async function getAllTags(lang: Locale): Promise<{ tag: string; count: number }[]> {
  const all = await getAllPosts(lang);
  const map = new Map<string, number>();
  for (const p of all) {
    for (const t of p.frontmatter.tags) {
      map.set(t, (map.get(t) ?? 0) + 1);
    }
  }
  return [...map.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);
}

export async function postExists(language: Locale, id: string): Promise<boolean> {
  const storage = getStorage();
  const raw = await storage.getText(idToPath(language, id));
  return raw != null;
}

/* ------------------- ADMIN MUTATIONS ------------------- */

const saveSchema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9/_-]*[a-z0-9]$/i, {
    message: "id must be category/slug with safe characters",
  }),
  language: z.enum(["zh", "en"]),
  frontmatter: z.object({
    title: z.string().min(1),
    date: z.string().min(1),
    category: z.string().min(1),
    tags: z.array(z.string()).default([]),
    summary: z.string().default(""),
    coverImage: z.string().optional(),
    draft: z.boolean().optional(),
  }),
  content: z.string(),
});

export type SavePostInput = z.infer<typeof saveSchema>;

export type SaveResult = { ok: true; id: string } | { ok: false; error: string };

/** Create a new post. Returns ok=false if a post with the same id already exists. */
export async function createPost(input: SavePostInput): Promise<SaveResult> {
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const { id, language, frontmatter, content } = parsed.data;
  if (await postExists(language, id)) {
    return { ok: false, error: "A post with this id already exists" };
  }
  const storage = getStorage();
  const path = idToPath(language, id);
  const md = serializeMarkdown({
    data: { ...frontmatter, schemaVersion: 1 },
    content,
  });
  await storage.put(path, md, { contentType: "text/markdown; charset=utf-8" });
  revalidateTag(`posts:${language}`, "max");
  revalidateTag(`post:${language}:${id}`, "max");
  return { ok: true, id };
}

/** Update an existing post. */
export async function updatePost(input: SavePostInput): Promise<SaveResult> {
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const { id, language, frontmatter, content } = parsed.data;
  const storage = getStorage();
  const path = idToPath(language, id);
  const md = serializeMarkdown({
    data: { ...frontmatter, schemaVersion: 1 },
    content,
  });
  await storage.put(path, md, { contentType: "text/markdown; charset=utf-8" });
  revalidateTag(`posts:${language}`, "max");
  revalidateTag(`post:${language}:${id}`, "max");
  return { ok: true, id };
}

export async function deletePost(language: Locale, id: string): Promise<void> {
  const storage = getStorage();
  await storage.delete(idToPath(language, id));
  revalidateTag(`posts:${language}`, "max");
  revalidateTag(`post:${language}:${id}`, "max");
}
