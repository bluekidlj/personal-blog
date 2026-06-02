"use server";

import { revalidatePath } from "next/cache";
import { getStorage } from "@/lib/storage";
import { isLocale, type Locale } from "@/lib/locales";

const MAX_SIZE = 4 * 1024 * 1024; // 4MB — leaves headroom under the 4.5MB serverless body limit

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
]);

export type UploadResult = { ok: true; url: string; pathname: string } | { ok: false; error: string };

export async function uploadImage(formData: FormData): Promise<UploadResult> {
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { ok: false, error: "No file provided" };
  }
  if (file.size === 0) {
    return { ok: false, error: "Empty file" };
  }
  if (file.size > MAX_SIZE) {
    return { ok: false, error: `File too large (max ${(MAX_SIZE / 1024 / 1024).toFixed(1)} MB)` };
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return { ok: false, error: `Unsupported type: ${file.type}` };
  }

  const lang = String(formData.get("language") ?? "");
  const locale: Locale = isLocale(lang) ? (lang as Locale) : "zh";
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const ext = file.name.split(".").pop()?.toLowerCase() || guessExt(file.type);
  const safeName = file.name
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9-_]/gi, "-")
    .slice(0, 60);
  const dest = `images/${yyyy}-${mm}/${locale}-${safeName || "image"}.${ext}`;

  const buf = Buffer.from(await file.arrayBuffer());
  const storage = getStorage();
  const result = await storage.put(dest, buf, {
    contentType: file.type,
    addRandomSuffix: true,
  });
  revalidatePath("/admin/images");
  return { ok: true, url: result.url, pathname: result.pathname };
}

export async function deleteImage(pathname: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!pathname.startsWith("images/")) {
    return { ok: false, error: "Invalid path" };
  }
  const storage = getStorage();
  await storage.delete(pathname);
  revalidatePath("/admin/images");
  return { ok: true };
}

function guessExt(mime: string): string {
  switch (mime) {
    case "image/jpeg": return "jpg";
    case "image/png": return "png";
    case "image/webp": return "webp";
    case "image/gif": return "gif";
    case "image/svg+xml": return "svg";
    case "image/avif": return "avif";
    default: return "bin";
  }
}
