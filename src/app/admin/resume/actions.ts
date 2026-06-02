"use server";

import { revalidatePath } from "next/cache";
import { saveResume } from "@/lib/resume";
import { isLocale, type Locale } from "@/lib/locales";

export async function saveResumeAction(input: {
  language: Locale;
  frontmatter: Record<string, unknown>;
  content: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!isLocale(input.language)) {
    return { ok: false, error: "Invalid language" };
  }
  const result = await saveResume(input);
  if (result.ok) revalidatePath("/admin/resume");
  return result;
}
