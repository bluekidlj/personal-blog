import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { locales } from "@/lib/locales";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = ["", "/posts", "/resume"];
  const entries: MetadataRoute.Sitemap = [];

  for (const lang of locales) {
    for (const p of staticPaths) {
      entries.push({
        url: `${BASE}/${lang}${p}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: p === "" ? 1.0 : 0.7,
      });
    }
    const posts = await getAllPosts(lang);
    for (const post of posts) {
      entries.push({
        url: `${BASE}/${lang}/posts/${post.id}`,
        lastModified: new Date(post.frontmatter.date),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
