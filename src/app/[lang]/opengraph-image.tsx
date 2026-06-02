import { ImageResponse } from "next/og";
import { getMessages } from "next-intl/server";
import { isLocale, type Locale } from "@/lib/locales";

export const runtime = "nodejs";
export const alt = "Personal Blog";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isLocale(lang) ? lang : "zh";
  const messages = await getMessages({ locale });
  const siteName =
    (messages as { site?: { name?: string } }).site?.name ?? "Blog";
  const tagline =
    (messages as { site?: { tagline?: string } }).site?.tagline ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background:
            "linear-gradient(135deg, #0a0a0a 0%, #0f1f1a 60%, #064e3b 100%)",
          color: "#ededed",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              background: "#34d399",
            }}
          />
          <div style={{ fontSize: 22, color: "#a3a3a3", letterSpacing: 0.5 }}>
            {siteName}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 600,
              lineHeight: 1.1,
              letterSpacing: -2,
              color: "#ffffff",
            }}
          >
            {locale === "zh" ? "个人博客" : "Personal Blog"}
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#a3a3a3",
              maxWidth: 900,
              lineHeight: 1.4,
            }}
          >
            {tagline}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 20,
            color: "#737373",
          }}
        >
          <div>{locale === "zh" ? "文章 · 简历" : "Posts · Resume"}</div>
          <div style={{ color: "#34d399" }}>→</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
