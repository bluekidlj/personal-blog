import "server-only";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

export function stripFrontmatter(input: string): string {
  const match = input.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  return match ? input.slice(match[0].length) : input;
}

export function extractExcerpt(markdown: string, maxLen = 200): string {
  const plain = stripFrontmatter(markdown)
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`]*`/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= maxLen) return plain;
  return plain.slice(0, maxLen).trimEnd() + "…";
}

const PRETTY_CODE_OPTIONS = {
  theme: { dark: "github-dark-dimmed", light: "github-light" },
  keepBackground: false,
  defaultLang: "plaintext",
} as Parameters<typeof rehypePrettyCode>[0];

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: false })
  .use(rehypePrettyCode, PRETTY_CODE_OPTIONS)
  .use(rehypeStringify, { allowDangerousHtml: false });

export async function renderMarkdown(markdown: string): Promise<string> {
  const file = await processor.process(markdown);
  return String(file);
}

/**
 * Rewrite relative image URLs in rendered HTML to absolute public URLs.
 * E.g. `images/foo.png` → https://...vercel-storage.com/images/foo.png
 */
export function rewriteHtmlImageUrls(
  html: string,
  transform: (src: string) => string,
): string {
  return html.replace(
    /(<img\s+[^>]*src=")([^"]+)(")/g,
    (_match, before, src, after) => `${before}${transform(src)}${after}`,
  );
}
