import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import type { Locale } from "@/lib/locales";

export async function Header({ locale }: { locale: Locale }) {
  const t = await getTranslations("nav");

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_80%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href={`/${locale}`}
          className="font-semibold tracking-tight text-[var(--foreground)]"
        >
          {`{ blog }`}
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <NavLink href={`/${locale}/posts`}>{t("posts")}</NavLink>
          <NavLink href={`/${locale}/resume`}>{t("resume")}</NavLink>
          <span className="mx-1 inline-block h-4 w-px bg-[var(--border)]" />
          <LanguageSwitcher current={locale} />
          <span className="ml-1">
            <ThemeToggle />
          </span>
        </nav>
      </div>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-md px-3 py-1.5 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
    >
      {children}
    </Link>
  );
}
