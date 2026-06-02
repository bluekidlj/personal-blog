"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, Trash2, Check } from "lucide-react";
import type { ImageMeta } from "@/types/content";
import { deleteImage } from "@/app/admin/images/actions";

export function ImageGrid({ images }: { images: ImageMeta[] }) {
  if (images.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-[var(--border)] p-12 text-center text-[var(--muted-foreground)]">
        No images yet. Upload your first one above.
      </p>
    );
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {images.map((img) => (
        <ImageCard key={img.pathname} image={img} />
      ))}
    </div>
  );
}

function ImageCard({ image }: { image: ImageMeta }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  function copy() {
    if (!image.url) return;
    navigator.clipboard.writeText(image.url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div className="group overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--card)]">
      <div className="relative aspect-video bg-[var(--muted)]">
        {image.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.url}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-[var(--muted-foreground)]">
            no url
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-1 p-2">
        <p className="truncate font-mono text-[10px] text-[var(--muted-foreground)]">
          {image.pathname}
        </p>
        <div className="flex items-center gap-0.5">
          <button
            onClick={copy}
            aria-label="Copy URL"
            className="inline-flex h-7 w-7 items-center justify-center rounded text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--accent)]" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
          {confirming ? (
            <>
              <button
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    await deleteImage(image.pathname);
                    setConfirming(false);
                    router.refresh();
                  })
                }
                className="rounded bg-red-500/10 px-1.5 py-0.5 text-[10px] text-red-500 hover:bg-red-500/20 disabled:opacity-50"
              >
                {pending ? "…" : "OK"}
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="rounded px-1.5 py-0.5 text-[10px] text-[var(--muted-foreground)]"
              >
                No
              </button>
            </>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              aria-label="Delete"
              className="inline-flex h-7 w-7 items-center justify-center rounded text-[var(--muted-foreground)] hover:bg-red-500/10 hover:text-red-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
