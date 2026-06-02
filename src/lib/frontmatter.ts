import matter from "gray-matter";
import { z } from "zod";

const dateLike = z
  .union([z.string(), z.date()])
  .transform((v) => (v instanceof Date ? v.toISOString() : v));

export const postFrontmatterSchema = z.object({
  schemaVersion: z.literal(1).default(1),
  title: z.string().min(1),
  date: dateLike, // accept ISO string or Date; normalize to ISO string
  category: z.string().min(1),
  tags: z.array(z.string()).default([]),
  summary: z.string().default(""),
  coverImage: z.string().optional(),
  draft: z.boolean().optional(),
});

export type PostFrontmatter = z.infer<typeof postFrontmatterSchema>;

export type ParsedMarkdown = {
  data: PostFrontmatter;
  content: string;
};

/** Strip UTF-8 BOM (some editors add it) and parse */
export function parseMarkdown(input: string): ParsedMarkdown {
  const cleaned = input.replace(/^﻿/, "");
  const parsed = matter(cleaned);
  const data = postFrontmatterSchema.parse(parsed.data);
  return { data, content: parsed.content };
}

export function serializeMarkdown({ data, content }: ParsedMarkdown): string {
  // gray-matter will serialize data and put --- fences around it
  return matter.stringify(content, data);
}
