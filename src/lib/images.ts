import "server-only";
import { revalidateTag } from "next/cache";
import { getStorage } from "@/lib/storage";
import type { ImageMeta } from "@/types/content";

export async function listImages(): Promise<ImageMeta[]> {
  const storage = getStorage();
  const items = await storage.list("images/");
  return items
    .map((i) => ({
      pathname: i.pathname,
      url: i.url ?? "",
      size: i.size,
      uploadedAt: i.uploadedAt,
    }))
    .sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1));
}

export async function revalidateImages() {
  revalidateTag("images", "max");
}
