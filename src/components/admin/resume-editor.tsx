"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Save, Eye } from "lucide-react";
import { locales, localeLabels, type Locale } from "@/lib/locales";
import { saveResumeAction } from "@/app/admin/resume/actions";

type ResumeData = {
  lang: Locale;
  frontmatter: Record<string, unknown>;
  content: string;
};

export function ResumeEditor({
  initial,
  data,
}: {
  initial: Locale;
  data: ResumeData[];
}) {
  const router = useRouter();
  const [lang, setLang] = useState<Locale>(initial);
  const current = data.find((d) => d.lang === lang) ?? data[0];
  const [content, setContent] = useState<string>(current.content);
  const [metaRaw, setMetaRaw] = useState<string>(JSON.stringify(current.frontmatter, null, 2));
  const [showPreview, setShowPreview] = useState(true);
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  function switchLang(next: Locale) {
    // Save current draft state into the data array
    const idx = data.findIndex((d) => d.lang === lang);
    if (idx >= 0) {
      data[idx] = { ...data[idx], content, frontmatter: parseMeta() ?? data[idx].frontmatter };
    }
    setLang(next);
    const found = data.find((d) => d.lang === next);
    if (found) {
      setContent(found.content);
      setMetaRaw(JSON.stringify(found.frontmatter, null, 2));
    }
  }

  function parseMeta(): Record<string, unknown> | null {
    try {
      return JSON.parse(metaRaw) as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const fm = parseMeta();
    if (fm === null) {
      setMsg({ kind: "err", text: "Frontmatter JSON is invalid" });
      return;
    }
    startTransition(async () => {
      const result = await saveResumeAction({ language: lang, frontmatter: fm, content });
      if (result.ok) {
        setMsg({ kind: "ok", text: "Saved" });
        router.refresh();
      } else {
        setMsg({ kind: "err", text: result.error });
      }
    });
  }

  const metaInvalid = parseMeta() === null;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <label className="text-sm text-[var(--muted-foreground)]">Language:</label>
          <select
            value={lang}
            onChange={(e) => switchLang(e.target.value as Locale)}
            className="rounded-md border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-sm"
          >
            {locales.map((l) => (
              <option key={l} value={l}>
                {localeLabels[l]}
              </option>
            ))}
          </select>
        </div>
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
            disabled={pending || metaInvalid}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 text-sm font-medium text-[var(--accent-foreground)] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {pending ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {msg && (
        <p
          className={`rounded-md border p-3 text-sm ${
            msg.kind === "ok"
              ? "border-[var(--accent)]/30 bg-[var(--accent)]/10"
              : "border-red-500/30 bg-red-500/10 text-red-500"
          }`}
        >
          {msg.text}
        </p>
      )}

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
          Frontmatter (JSON)
        </label>
        <textarea
          value={metaRaw}
          onChange={(e) => setMetaRaw(e.target.value)}
          rows={8}
          spellCheck={false}
          className={`w-full rounded-lg border bg-[var(--card)] p-3 font-mono text-xs leading-relaxed focus:outline-none focus:ring-1 ${
            metaInvalid
              ? "border-red-500/40 focus:ring-red-500"
              : "border-[var(--border)] focus:ring-[var(--ring)]"
          }`}
        />
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Editable as JSON. Save will write it as YAML in the file.
        </p>
      </div>

      <div className={showPreview ? "grid gap-4 lg:grid-cols-2" : ""}>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
            Body (Markdown)
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={24}
            spellCheck={false}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 font-mono text-sm leading-relaxed focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
          />
        </div>
        {showPreview && (
          <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="prose prose-neutral dark:prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
