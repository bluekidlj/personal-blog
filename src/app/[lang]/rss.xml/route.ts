import { getAllPosts } from "@/lib/posts";
import { isLocale, type Locale } from "@/lib/locales";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ lang: string }> },
) {
  const { lang } = await params;
  if (!isLocale(lang)) {
    return new Response("Not found", { status: 404 });
  }
  const locale = lang as Locale;
  const posts = await getAllPosts(locale);
  const titleMap = { zh: "个人博客", en: "Personal Blog" };
  const descMap = {
    zh: "最新文章",
    en: "Latest posts",
  };

  const items = posts
    .map((post) => {
      const url = `${BASE}/${locale}/posts/${post.id}`;
      return `
    <item>
      <title>${escapeXml(post.frontmatter.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${new Date(post.frontmatter.date).toUTCString()}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>
      <category>${escapeXml(post.category)}</category>
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(titleMap[locale])}</title>
    <link>${BASE}/${locale}</link>
    <description>${escapeXml(descMap[locale])}</description>
    <language>${locale}</language>${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
