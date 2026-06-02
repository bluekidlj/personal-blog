"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { uploadImage } from "@/app/admin/images/actions";

export function ImageUploader() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<"zh" | "en">("zh");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-xs text-[var(--muted-foreground)]">Language tag:</label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as "zh" | "en")}
          className="rounded-md border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-sm"
        >
          <option value="zh">zh</option>
          <option value="en">en</option>
        </select>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={pending}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 text-sm font-medium text-[var(--accent-foreground)] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Upload className="h-4 w-4" />
          {pending ? "Uploading…" : "Upload image"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = e.target.files;
            if (!files || files.length === 0) return;
            setError(null);
            startTransition(async () => {
              for (const file of Array.from(files)) {
                const fd = new FormData();
                fd.set("file", file);
                fd.set("language", language);
                const result = await uploadImage(fd);
                if (!result.ok) {
                  setError(`${file.name}: ${result.error}`);
                }
              }
              router.refresh();
            });
            e.target.value = "";
          }}
        />
      </div>
      {error && (
        <p className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
