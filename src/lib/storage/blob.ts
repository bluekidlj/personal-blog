import { put, del, list } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import type { StorageAdapter, StorageItem } from "./types";

function toItem(b: { pathname: string; size: number; uploadedAt: Date; url?: string }): StorageItem {
  return {
    pathname: b.pathname,
    size: b.size,
    uploadedAt: new Date(b.uploadedAt),
    url: b.url,
  };
}

export const blobStorage: StorageAdapter = {
  async getText(path) {
    const items = await list({ prefix: path, limit: 1 });
    const match = items.blobs.find((b) => b.pathname === path);
    if (!match) return null;
    const res = await fetch(match.url);
    if (!res.ok) return null;
    return await res.text();
  },

  async getBuffer(path) {
    const items = await list({ prefix: path, limit: 1 });
    const match = items.blobs.find((b) => b.pathname === path);
    if (!match) return null;
    const res = await fetch(match.url);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    return Buffer.from(arr);
  },

  async put(path, body, options) {
    const pathname = options?.addRandomSuffix
      ? insertSuffixBeforeExt(path, randomUUID())
      : path;
    const result = await put(pathname, body, {
      access: "public",
      contentType: options?.contentType,
      allowOverwrite: true,
    });
    return { url: result.url, pathname: result.pathname };
  },

  async delete(path) {
    await del(path);
  },

  async list(prefix) {
    const out: StorageItem[] = [];
    let cursor: string | undefined;
    do {
      const res = await list({ prefix, cursor });
      for (const b of res.blobs) out.push(toItem(b));
      cursor = res.cursor;
    } while (cursor);
    return out;
  },
};

function insertSuffixBeforeExt(path: string, suffix: string): string {
  const idx = path.lastIndexOf(".");
  if (idx < 0) return `${path}-${suffix}`;
  return `${path.slice(0, idx)}-${suffix}${path.slice(idx)}`;
}
