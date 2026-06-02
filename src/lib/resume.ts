import "server-only";
import { revalidateTag } from "next/cache";
import matter from "gray-matter";
import { getStorage } from "@/lib/storage";
import { renderMarkdown } from "@/lib/markdown";
import type { ResumeData } from "@/types/content";
import type { Locale } from "@/lib/locales";
import { z } from "zod";

const RESUME_PATH = (lang: Locale) => `pages/resume.${lang}.md`;

const resumeFrontmatterSchema = z
  .record(z.string(), z.unknown())
  .transform((m) => ({ ...m, schemaVersion: 1 as const }));

function parseResume(input: string) {
  const cleaned = input.replace(/^﻿/, "");
  const parsed = matter(cleaned);
  const data = resumeFrontmatterSchema.parse(parsed.data);
  return { data, content: parsed.content };
}

function serializeResume({ data, content }: { data: Record<string, unknown>; content: string }) {
  return matter.stringify(content, data);
}

export async function getResume(lang: Locale): Promise<{ data: ResumeData; html: string } | null> {
  const storage = getStorage();
  const raw = await storage.getText(RESUME_PATH(lang));
  if (raw == null) return null;
  const { data, content } = parseResume(raw);
  const html = await renderMarkdown(content);
  return {
    data: { language: lang, frontmatter: data, content },
    html,
  };
}

const saveSchema = z.object({
  language: z.enum(["zh", "en"]),
  frontmatter: z.record(z.string(), z.unknown()).default({}),
  content: z.string(),
});

export type SaveResumeInput = z.infer<typeof saveSchema>;

export async function saveResume(input: SaveResumeInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const storage = getStorage();
  const path = RESUME_PATH(parsed.data.language);
  const md = serializeResume({
    data: { ...parsed.data.frontmatter, schemaVersion: 1 },
    content: parsed.data.content,
  });
  await storage.put(path, md, { contentType: "text/markdown; charset=utf-8" });
  revalidateTag(`resume:${parsed.data.language}`, "max");
  return { ok: true };
}
