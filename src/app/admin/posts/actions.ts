"use server";

import { revalidatePath } from "next/cache";
import { createPost, updatePost, deletePost, postExists } from "@/lib/posts";
import type { SavePostInput } from "@/lib/posts";
import type { Locale } from "@/lib/locales";

export type ActionResult = { ok: true; id: string } | { ok: false; error: string };

export async function createPostAction(input: SavePostInput): Promise<ActionResult> {
  const result = await createPost(input);
  if (result.ok) {
    revalidatePath("/admin/posts");
    return { ok: true, id: result.id };
  }
  return { ok: false, error: result.error };
}

export async function updatePostAction(
  originalId: string,
  input: SavePostInput,
): Promise<ActionResult> {
  // If id changed, we need to delete the old file
  if (originalId !== input.id) {
    if (await postExists(input.language, input.id)) {
      return { ok: false, error: "A post with this id already exists" };
    }
    await deletePost(input.language, originalId);
  }
  const result = await updatePost(input);
  if (result.ok) {
    revalidatePath("/admin/posts");
    return { ok: true, id: result.id };
  }
  return { ok: false, error: result.error };
}

export async function deletePostAction(language: Locale, id: string): Promise<void> {
  await deletePost(language, id);
  revalidatePath("/admin/posts");
}
