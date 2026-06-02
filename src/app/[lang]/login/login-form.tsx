"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { loginAction } from "./actions";
import type { Locale } from "@/lib/locales";

export function LoginForm({
  next,
  locale,
  labels,
  hasPassword,
}: {
  next: string;
  locale: Locale;
  labels: { password: string; submit: string; wrong: string };
  hasPassword: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!hasPassword) {
    return (
      <p className="rounded-md border border-dashed border-[var(--border)] p-4 text-sm text-[var(--muted-foreground)]">
        SITE_PASSWORD is not configured. Set it in .env.local before logging in.
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        const formData = new FormData(e.currentTarget);
        formData.set("locale", locale);
        if (next) formData.set("next", next);
        startTransition(async () => {
          const result = await loginAction(formData);
          if (result.ok) {
            router.push(result.next);
            router.refresh();
          } else {
            setError(labels.wrong);
          }
        });
      }}
      className="space-y-4"
    >
      <div>
        <label className="mb-1.5 block text-sm font-medium" htmlFor="password">
          {labels.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoFocus
          className="w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
        />
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-10 w-full items-center justify-center rounded-md bg-[var(--accent)] text-sm font-medium text-[var(--accent-foreground)] transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "…" : labels.submit}
      </button>
    </form>
  );
}
