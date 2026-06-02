"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { Languages } from "lucide-react";
import { locales, localeLabels, isLocale, type Locale } from "@/lib/locales";

export function LanguageSwitcher({ current }: { current: Locale }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function switchTo(locale: Locale) {
    if (locale === current) return;
    // Replace the leading /[lang] segment
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length > 0 && isLocale(segments[0])) {
      segments[0] = locale;
    } else {
      segments.unshift(locale);
    }
    const next = `/${segments.join("/")}`;
    startTransition(() => router.push(next));
  }

  return (
    <div className="relative inline-flex items-center">
      <Languages className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--muted-foreground)]" />
      <select
        aria-label="Language"
        value={current}
        onChange={(e) => switchTo(e.target.value as Locale)}
        disabled={pending}
        className="h-9 appearance-none rounded-md border border-[var(--border)] bg-[var(--card)] pl-8 pr-3 text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
      >
        {locales.map((l) => (
          <option key={l} value={l}>
            {localeLabels[l]}
          </option>
        ))}
      </select>
    </div>
  );
}
