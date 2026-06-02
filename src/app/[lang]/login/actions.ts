"use server";

import { cookies } from "next/headers";
import { requireSitePassword } from "@/lib/env";
import { signSession, authCookie } from "@/lib/auth";
import { isLocale, type Locale } from "@/lib/locales";
import { redirect } from "next/navigation";

export async function loginAction(formData: FormData): Promise<{ ok: true; next: string } | { ok: false }> {
  const password = String(formData.get("password") ?? "");
  const locale = String(formData.get("locale") ?? "zh");
  const next = String(formData.get("next") ?? "");

  const expected = (() => {
    try {
      return requireSitePassword();
    } catch {
      return null;
    }
  })();

  if (!expected || password !== expected) {
    return { ok: false };
  }

  const token = await signSession();
  const cookieStore = await cookies();
  cookieStore.set(authCookie.name, token, authCookie.options);

  const safeNext =
    next && next.startsWith("/") && !next.startsWith("//")
      ? next
      : isLocale(locale)
        ? `/${locale}/admin`
        : "/admin";

  return { ok: true, next: safeNext };
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(authCookie.name);
  redirect("/");
}
