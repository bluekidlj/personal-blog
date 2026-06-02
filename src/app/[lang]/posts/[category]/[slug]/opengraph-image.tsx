import { ImageResponse } from "next/og";
import { isLocale, type Locale } from "@/lib/locales";
import { getPost } from "@/lib/posts";
import { formatDate } from "@/lib/utils";

export const runtime = "nodejs";
export const alt = "Blog Post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ lang: string; category: string; slug: string }>;
}) {
  const { lang, category, slug } = await params;
  const locale: Locale = isLocale(lang) ? lang : "zh";
  const post = await getPost(locale, `${category}/${slug}`);

  const title = post?.frontmatter.title ?? "Untitled";
  const summary = post?.frontmatter.summary ?? post?.excerpt ?? "";
  const dateLabel = post?.frontmatter.date
    ? formatDate(post.frontmatter.date, locale)
    : "";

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
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              border: "1px solid #34d399",
              color: "#34d399",
              fontSize: 20,
            }}
          >
            {post?.category ?? category}
          </div>
          {dateLabel && (
            <div style={{ fontSize: 20, color: "#a3a3a3" }}>{dateLabel}</div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 600,
              lineHeight: 1.1,
              letterSpacing: -1.5,
              color: "#ffffff",
            }}
          >
            {title}
          </div>
          {summary && (
            <div
              style={{
                fontSize: 26,
                color: "#a3a3a3",
                maxWidth: 950,
                lineHeight: 1.4,
              }}
            >
              {summary.slice(0, 140)}
            </div>
          )}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 20,
            color: "#737373",
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              background: "#34d399",
            }}
          />
          <div>{locale === "zh" ? "阅读全文" : "Read more"}</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
