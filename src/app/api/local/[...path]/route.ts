import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { localStorage } from "@/lib/storage";
import { env } from "@/lib/env";

const STORAGE_ROOT = path.resolve(process.cwd(), ".storage");

function resolveSafe(p: string): string | null {
  const normalized = path.normalize(p).replace(/^[/\\]+/, "");
  const full = path.join(STORAGE_ROOT, normalized);
  if (!full.startsWith(STORAGE_ROOT)) return null;
  return full;
}

const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  if (env.STORAGE_BACKEND === "blob") {
    return new NextResponse("Not found", { status: 404 });
  }
  const { path: parts } = await params;
  const key = parts.join("/");
  const full = resolveSafe(key);
  if (!full) return new NextResponse("Bad path", { status: 400 });

  try {
    const buf = await fs.readFile(full);
    const ext = path.extname(full).toLowerCase();
    const contentType = MIME[ext] ?? "application/octet-stream";
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=3600" },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
