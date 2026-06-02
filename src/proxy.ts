import { NextRequest, NextResponse } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { locales, defaultLocale, type Locale } from "@/lib/locales";
import { verifySession, authCookie } from "@/lib/auth";

const intlMiddleware = createIntlMiddleware({
  locales,
  defaultLocale,
  localePrefix: "always",
});

const ADMIN_PREFIXES = ["/admin"];
const ADMIN_API_PREFIXES = ["/api/admin"];
// Paths that must NOT be locale-prefixed (admin is English-only for the author)
const NON_LOCALIZED_PREFIXES = ["/admin", ...ADMIN_API_PREFIXES];

function stripLocale(pathname: string): string {
  for (const l of locales) {
    if (pathname === `/${l}`) return "/";
    if (pathname.startsWith(`/${l}/`)) return `/${pathname.slice(l.length + 2)}`;
  }
  return pathname;
}

function isProtectedPath(pathname: string): boolean {
  const stripped = stripLocale(pathname);
  return (
    ADMIN_PREFIXES.some((p) => stripped === p || stripped.startsWith(`${p}/`)) ||
    ADMIN_API_PREFIXES.some((p) => stripped === p || stripped.startsWith(`${p}/`))
  );
}

function isNonLocalizedPath(pathname: string): boolean {
  return NON_LOCALIZED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

function localeFromPath(pathname: string): Locale {
  for (const l of locales) {
    if (pathname === `/${l}` || pathname.startsWith(`/${l}/`)) return l;
  }
  return defaultLocale;
}

export default async function proxy(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl;

  // 1. Auth gate for /admin and /api/admin (works whether or not the path has a locale prefix)
  if (isProtectedPath(pathname)) {
    const token = req.cookies.get(authCookie.name)?.value;
    const session = await verifySession(token);
    if (!session) {
      if (pathname.startsWith("/api/")) {
        return new NextResponse(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }
      const locale = localeFromPath(pathname);
      const loginUrl = new URL(`/${locale}/login`, req.url);
      if (pathname !== "/") {
        loginUrl.searchParams.set("next", pathname);
      }
      return NextResponse.redirect(loginUrl);
    }

    // 2. If authed and path is non-localized (e.g. /admin), pass through without intl redirect
    if (isNonLocalizedPath(pathname)) {
      return NextResponse.next();
    }
  }

  // 3. If visiting /[lang]/login while already authed, bounce to /admin
  const stripped = stripLocale(pathname);
  if (stripped === "/login" || stripped.startsWith("/login/")) {
    const token = req.cookies.get(authCookie.name)?.value;
    const session = await verifySession(token);
    if (session) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
  }

  // 4. Public routes: delegate to next-intl for locale prefixing
  return intlMiddleware(req);
}

export const config = {
  matcher: ["/((?!_next|api/auth|.*\\..*).*)"],
};
