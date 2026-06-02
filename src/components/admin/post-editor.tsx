"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Save, Eye, Image as ImageIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { createPostAction, updatePostAction, type ActionResult } from "@/app/admin/posts/actions";
import { uploadImage } from "@/app/admin/images/actions";
import type { Locale } from "@/lib/locales";
import { slugify, todayIsoDate } from "@/lib/utils";

type PostState = {
  id: string; // category/slug
  category: string;
  slug: string;
  language: Locale;
  title: string;
  date: string; // ISO string from datetime-local
  tags: string; // comma-separated
  summary: string;
  coverImage: string;
  draft: boolean;
  content: string;
};

type Initial = {
  id: string;
  language: Locale;
  title: string;
  date: string; // ISO
  category: string;
  tags: string[];
  summary: string;
  coverImage: string;
  draft: boolean;
  content: string;
};

function fromInitial(initial: Initial | null, defaultLang: Locale): PostState {
  if (!initial) {
    return {
      id: "",
      category: "",
      slug: "",
      language: defaultLang,
      title: "",
      date: todayIsoDate().slice(0, 16),
      tags: "",
      summary: "",
      coverImage: "",
      draft: false,
      content: "# Title\n\nWrite your post here.\n",
    };
  }
  return {
    id: initial.id,
    category: initial.category,
    slug: initial.id.includes("/") ? initial.id.split("/").slice(1).join("/") : initial.id,
    language: initial.language,
    title: initial.title,
    date: initial.date.slice(0, 16),
    tags: initial.tags.join(", "),
    summary: initial.summary,
    coverImage: initial.coverImage,
    draft: initial.draft,
    content: initial.content,
  };
}

export function PostEditor({
  initial,
  mode,
}: {
  initial: Initial | null;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [state, setState] = useState<PostState>(() => fromInitial(initial, "zh"));

  // Auto-derive slug from title if empty (and we're in create mode)
  function setTitle(title: string) {
    setState((s) => {
      const updates: Partial<PostState> = { title };
      if (mode === "create" && !s.slug) {
        updates.slug = slugify(title);
        updates.id = s.category && updates.slug ? `${s.category}/${updates.slug}` : "";
      }
      return { ...s, ...updates };
    });
  }

  function setCategory(category: string) {
    setState((s) => {
      const updates: Partial<PostState> = { category };
      updates.id = category && s.slug ? `${category}/${s.slug}` : "";
      return { ...s, ...updates };
    });
  }

  function setSlug(slug: string) {
    const cleanSlug = slugify(slug);
    setState((s) => ({
      ...s,
      slug: cleanSlug,
      id: s.category && cleanSlug ? `${s.category}/${cleanSlug}` : "",
    }));
  }

  function setLanguage(language: Locale) {
    setState((s) => ({ ...s, language }));
  }

  async function onUploadImage(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      formData.set("language", state.language);
      const result = await uploadImage(formData);
      if (result.ok) {
        const insertion = `![${file.name}](${result.url})`;
        setState((s) => ({ ...s, content: s.content + "\n" + insertion + "\n" }));
      } else {
        setError(result.error);
      }
    } finally {
      setUploading(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    const input = {
      id: state.id,
      language: state.language,
      frontmatter: {
        title: state.title.trim(),
        date: new Date(state.date).toISOString(),
        category: state.category.trim(),
        tags: state.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        summary: state.summary,
        coverImage: state.coverImage || undefined,
        draft: state.draft || undefined,
      },
      content: state.content,
    };
    if (!input.id || !input.frontmatter.title || !input.frontmatter.category) {
      setError("Title, category, and slug are required");
      return;
    }
    startTransition(async () => {
      let result: ActionResult;
      if (mode === "create") {
        result = await createPostAction(input);
      } else {
        result = await updatePostAction(initial!.id, input);
      }
      if (result.ok) {
        setSuccess(true);
        router.push("/admin/posts");
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">
          {mode === "create" ? "New post" : "Edit post"}
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--card)] px-3 text-sm transition-colors hover:bg-[var(--muted)]"
          >
            <Eye className="h-4 w-4" />
            {showPreview ? "Hide preview" : "Show preview"}
          </button>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 text-sm font-medium text-[var(--accent-foreground)] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {pending ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
          {error}
        </p>
      )}
      {success && (
        <p className="rounded-md border border-[var(--accent)]/30 bg-[var(--accent)]/10 p-3 text-sm">
          Saved.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title">
          <input
            value={state.title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="input"
          />
        </Field>
        <Field label="Language">
          <select
            value={state.language}
            onChange={(e) => setLanguage(e.target.value as Locale)}
            className="input"
          >
            <option value="zh">中文</option>
            <option value="en">English</option>
          </select>
        </Field>
        <Field label="Category">
          <input
            value={state.category}
            onChange={(e) => setCategory(e.target.value)}
            required
            placeholder="tech / life / notes / ..."
            className="input"
          />
        </Field>
        <Field label="Slug (auto from title)">
          <input
            value={state.slug}
            onChange={(e) => setSlug(e.target.value)}
            required
            placeholder="my-post-title"
            className="input"
          />
        </Field>
        <Field label="ID (category/slug)">
          <input
            value={state.id}
            readOnly
            className="input font-mono text-xs opacity-70"
          />
        </Field>
        <Field label="Date">
          <input
            type="datetime-local"
            value={state.date}
            onChange={(e) => setState((s) => ({ ...s, date: e.target.value }))}
            className="input"
          />
        </Field>
        <Field label="Tags (comma-separated)" full>
          <input
            value={state.tags}
            onChange={(e) => setState((s) => ({ ...s, tags: e.target.value }))}
            placeholder="react, nextjs, tutorial"
            className="input"
          />
        </Field>
        <Field label="Summary" full>
          <textarea
            value={state.summary}
            onChange={(e) => setState((s) => ({ ...s, summary: e.target.value }))}
            rows={2}
            className="input"
          />
        </Field>
        <Field label="Cover image URL (optional)" full>
          <input
            value={state.coverImage}
            onChange={(e) => setState((s) => ({ ...s, coverImage: e.target.value }))}
            placeholder="https://... (paste a Blob URL after uploading)"
            className="input"
          />
        </Field>
        <Field label="Draft" full>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={state.draft}
              onChange={(e) => setState((s) => ({ ...s, draft: e.target.checked }))}
            />
            Hide from public site
          </label>
        </Field>
      </div>

      <Field label="Content (Markdown)">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--card)] px-3 text-sm transition-colors hover:bg-[var(--muted)]">
            <ImageIcon className="h-4 w-4" />
            {uploading ? "Uploading…" : "Upload image"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUploadImage(f);
                e.currentTarget.value = "";
              }}
            />
          </label>
          <p className="text-xs text-[var(--muted-foreground)]">
            Uploads to Vercel Blob and inserts Markdown at the cursor end.
          </p>
        </div>
      </Field>

      <div className={showPreview ? "grid gap-4 lg:grid-cols-2" : ""}>
        <div>
          <textarea
            value={state.content}
            onChange={(e) => setState((s) => ({ ...s, content: e.target.value }))}
            rows={28}
            spellCheck={false}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 font-mono text-sm leading-relaxed focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
          />
        </div>
        {showPreview && (
          <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="prose prose-neutral dark:prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{state.content}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid var(--border);
          background: var(--card);
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          color: var(--foreground);
        }
        .input:focus {
          outline: none;
          box-shadow: 0 0 0 1px var(--ring);
        }
      `}</style>
    </form>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
        {label}
      </span>
      {children}
    </label>
  );
}
