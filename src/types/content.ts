import type { PostFrontmatter } from "@/lib/frontmatter";

export type Post = {
  id: string; // e.g. "tech/hello-world"
  slug: string; // filename without .md
  category: string;
  language: string; // "zh" | "en"
  frontmatter: PostFrontmatter;
  /** First ~200 chars of plain-text body, for previews */
  excerpt: string;
};

export type PostWithContent = Post & {
  content: string;
};

export type ImageMeta = {
  pathname: string;
  url: string;
  size: number;
  uploadedAt: Date;
};

export type ResumeData = {
  language: string;
  frontmatter: Record<string, unknown>;
  content: string;
};
