import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { isLocale, type Locale } from "@/lib/locales";
import { requireSitePassword } from "@/lib/env";
import { LoginForm } from "./login-form";

export const metadata = { title: "Login" };

export default function LoginPage(props: PageProps<"/[lang]/login">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-24" />}>
      <LoginPageInner {...props} />
    </Suspense>
  );
}

async function LoginPageInner({
  params,
  searchParams,
}: PageProps<"/[lang]/login">) {
  const { lang } = await params;
  if (!isLocale(lang)) redirect("/");
  const locale = lang as Locale;
  const { next } = await searchParams;

  const t = await getTranslations({ locale, namespace: "login" });
  const password = requireSitePassword(); // existence check, not the value

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-24">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">{t("title")}</h1>
      <LoginForm
        next={typeof next === "string" ? next : ""}
        locale={locale}
        labels={{ password: t("password"), submit: t("submit"), wrong: t("wrong") }}
        hasPassword={!!password}
      />
    </div>
  );
}
