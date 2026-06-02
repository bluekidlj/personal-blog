import { promises as fs } from "node:fs";
import path from "node:path";
import { blobStorage } from "../src/lib/storage/blob";
import { localStorage } from "../src/lib/storage/local";

const STORAGE_BACKEND = (process.env.STORAGE_BACKEND ?? "local") as "blob" | "local";

type SeedFile = { src: string; dest: string; contentType: string };

const SEED_FILES: SeedFile[] = [
  { src: "content/seed-resume.zh.md", dest: "pages/resume.zh.md", contentType: "text/markdown; charset=utf-8" },
  { src: "content/seed-resume.en.md", dest: "pages/resume.en.md", contentType: "text/markdown; charset=utf-8" },
  { src: "content/seed-posts/hello-world.zh.md", dest: "posts/zh/life/hello-world.md", contentType: "text/markdown; charset=utf-8" },
  { src: "content/seed-posts/hello-world.en.md", dest: "posts/en/life/hello-world.md", contentType: "text/markdown; charset=utf-8" },
  { src: "content/seed-posts/building-this-blog.zh.md", dest: "posts/zh/tech/building-this-blog.md", contentType: "text/markdown; charset=utf-8" },
  { src: "content/seed-posts/building-this-blog.en.md", dest: "posts/en/tech/building-this-blog.md", contentType: "text/markdown; charset=utf-8" },
];

async function main() {
  const storage = STORAGE_BACKEND === "blob" ? blobStorage : localStorage;
  const mode = STORAGE_BACKEND === "blob" ? "Vercel Blob" : "local fs";

  console.log(`Seeding to ${mode}...`);

  for (const file of SEED_FILES) {
    const fullSrc = path.resolve(process.cwd(), file.src);
    const body = await fs.readFile(fullSrc, "utf8");

    // Only seed if not already present (don't clobber edits)
    const existing = await storage.getText(file.dest);
    if (existing != null) {
      console.log(`  · ${file.dest} (exists, skipping)`);
      continue;
    }
    await storage.put(file.dest, body, { contentType: file.contentType });
    console.log(`  ✓ ${file.dest}`);
  }

  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
