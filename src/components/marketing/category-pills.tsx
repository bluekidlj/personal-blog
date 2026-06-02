import Link from "next/link";
import type { Locale } from "@/lib/locales";

export function CategoryPills({
  categories,
  locale,
  active,
}: {
  categories: { category: string; count: number }[];
  locale: Locale;
  active?: string;
}) {
  return (
    <div className="-mx-1 flex flex-wrap gap-2">
      <Pill href={`/${locale}/posts`} active={!active} count={undefined} label="All" />
      {categories.map(({ category, count }) => (
        <Pill
          key={category}
          href={`/${locale}/category/${encodeURIComponent(category)}`}
          active={active === category}
          count={count}
          label={category}
        />
      ))}
    </div>
  );
}

function Pill({
  href,
  active,
  count,
  label,
}: {
  href: string;
  active: boolean;
  count: number | undefined;
  label: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors ${
        active
          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
          : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
      }`}
    >
      {label}
      {count !== undefined && (
        <span className={`text-xs ${active ? "opacity-80" : "opacity-60"}`}>{count}</span>
      )}
    </Link>
  );
}
