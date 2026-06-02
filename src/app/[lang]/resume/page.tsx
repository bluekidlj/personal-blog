import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getResume } from "@/lib/resume";
import { MarkdownRenderer } from "@/components/markdown/markdown-renderer";
import { isLocale, type Locale } from "@/lib/locales";

export async function generateMetadata({ params }: PageProps<"/[lang]/resume">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getTranslations({ locale: lang, namespace: "resume" });
  return { title: t("title") };
}

export default async function ResumePage({ params }: PageProps<"/[lang]/resume">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const t = await getTranslations({ locale, namespace: "resume" });

  const resume = await getResume(locale);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">{t("title")}</h1>
      {resume ? (
        <MarkdownRenderer html={resume.html} />
      ) : (
        <p className="rounded-lg border border-dashed border-[var(--border)] p-8 text-center text-[var(--muted-foreground)]">
          {locale === "zh" ? "简历尚未发布。" : "Resume not yet published."}
        </p>
      )}
    </div>
  );
}
