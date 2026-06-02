import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { StorageAdapter, StorageItem } from "./types";

const STORAGE_ROOT = path.resolve(process.cwd(), ".storage");

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

function resolvePath(p: string): string {
  // Normalize and prevent path traversal
  const normalized = path.normalize(p).replace(/^[/\\]+/, "");
  const full = path.join(STORAGE_ROOT, normalized);
  if (!full.startsWith(STORAGE_ROOT)) {
    throw new Error(`Invalid path: ${p}`);
  }
  return full;
}

function insertSuffixBeforeExt(p: string, suffix: string): string {
  const ext = path.extname(p);
  if (!ext) return `${p}-${suffix}`;
  return `${p.slice(0, -ext.length)}-${suffix}${ext}`;
}

export const localStorage: StorageAdapter = {
  async getText(p) {
    try {
      return await fs.readFile(resolvePath(p), "utf8");
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw err;
    }
  },

  async getBuffer(p) {
    try {
      return await fs.readFile(resolvePath(p));
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw err;
    }
  },

  async put(p, body, options) {
    const finalPath = options?.addRandomSuffix
      ? insertSuffixBeforeExt(p, randomUUID())
      : p;
    const full = resolvePath(finalPath);
    await ensureDir(path.dirname(full));
    const buf = typeof body === "string" ? Buffer.from(body, "utf8") : body;
    await fs.writeFile(full, buf);
    return {
      url: `/api/local/${encodeURI(finalPath)}`,
      pathname: finalPath,
    };
  },

  async delete(p) {
    try {
      await fs.unlink(resolvePath(p));
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    }
  },

  async list(prefix) {
    const dir = resolvePath(prefix);
    const out: StorageItem[] = [];
    const walk = async (absDir: string, relDir: string) => {
      let entries: import("node:fs").Dirent[];
      try {
        entries = await fs.readdir(absDir, { withFileTypes: true });
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code === "ENOENT") return;
        throw err;
      }
      for (const entry of entries) {
        const full = path.join(absDir, entry.name);
        const rel = relDir ? path.posix.join(relDir, entry.name) : entry.name;
        if (entry.isDirectory()) {
          await walk(full, rel);
        } else if (entry.isFile()) {
          const stat = await fs.stat(full);
          out.push({
            pathname: rel.replace(/\\/g, "/"),
            size: stat.size,
            uploadedAt: stat.mtime,
          });
        }
      }
    };
    try {
      await walk(dir, "");
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    }
    return out;
  },
};
