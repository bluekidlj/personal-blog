import { getTranslations } from "next-intl/server";

export async function Footer() {
  const t = await getTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)] py-8 text-sm text-[var(--muted-foreground)]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
        <p>© {year}</p>
        <p>{t("builtWith")}</p>
      </div>
    </footer>
  );
}
