import { getResume } from "@/lib/resume";
import { ResumeEditor } from "@/components/admin/resume-editor";
import { locales, type Locale } from "@/lib/locales";

export default async function AdminResumePage({
  searchParams,
}: PageProps<"/admin/resume">) {
  const { lang } = await searchParams;
  const initial: Locale = (locales as readonly string[]).includes(String(lang))
    ? (lang as Locale)
    : "zh";

  const all = await Promise.all(
    locales.map(async (l) => {
      const r = await getResume(l);
      return { lang: l, resume: r };
    }),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Resume</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Edit the Markdown content for each language. Frontmatter fields (name, title, email, github, etc.) are
          shown at the top of the page.
        </p>
      </div>
      <ResumeEditor
        initial={initial}
        data={all.map(({ lang, resume }) => ({
          lang,
          frontmatter: (resume?.data.frontmatter ?? {}) as Record<string, unknown>,
          content: resume?.data.content ?? "",
        }))}
      />
    </div>
  );
}
