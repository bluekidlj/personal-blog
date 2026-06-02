import { z } from "zod";

const envSchema = z.object({
  SITE_PASSWORD: z.string().min(4).optional(),
  SESSION_SECRET: z.string().min(32).optional(),
  BLOB_READ_WRITE_TOKEN: z.string().optional(),
  STORAGE_BACKEND: z.enum(["blob", "local"]).default("local"),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success && process.env.NODE_ENV === "production") {
  console.warn(
    "[env] Some environment variables are missing or invalid:",
    parsed.error.flatten().fieldErrors,
  );
}

export const env = parsed.success
  ? parsed.data
  : ({
      STORAGE_BACKEND: "local",
    } as z.infer<typeof envSchema>);

export function requireSitePassword(): string {
  if (!env.SITE_PASSWORD) {
    throw new Error(
      "SITE_PASSWORD is not set. Define it in .env.local or your deployment environment.",
    );
  }
  return env.SITE_PASSWORD;
}

export function requireSessionSecret(): string {
  const secret = env.SESSION_SECRET ?? env.SITE_PASSWORD;
  if (!secret || secret.length < 16) {
    throw new Error(
      "SESSION_SECRET (or SITE_PASSWORD fallback) must be at least 16 characters.",
    );
  }
  return secret;
}

export function requireBlobToken(): string {
  if (!env.BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN is not set. Add it via Vercel Blob integration or .env.local.",
    );
  }
  return env.BLOB_READ_WRITE_TOKEN;
}
