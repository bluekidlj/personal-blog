import "server-only";
import { env } from "@/lib/env";
import { blobStorage } from "./blob";
import { localStorage } from "./local";
import type { StorageAdapter } from "./types";

let cached: StorageAdapter | null = null;

export function getStorage(): StorageAdapter {
  if (cached) return cached;
  cached = env.STORAGE_BACKEND === "blob" ? blobStorage : localStorage;
  return cached;
}

// Re-export the concrete adapters for callers that need to bypass the
// env-driven selection (e.g. the seed script, local preview server).
export { blobStorage, localStorage };
export type { StorageAdapter, StorageItem } from "./types";
