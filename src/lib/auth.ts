import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { requireSessionSecret } from "./env";

const COOKIE_NAME = "pb_auth";
const ALG = "HS256";
const SESSION_DURATION_DAYS = 30;

function getKey(): Uint8Array {
  return new TextEncoder().encode(requireSessionSecret());
}

export type SessionPayload = {
  role: "admin";
  iat: number;
  exp: number;
};

export async function signSession(): Promise<string> {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DURATION_DAYS * 24 * 60 * 60;
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getKey());
}

export async function verifySession(token: string | undefined | null): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getKey(), { algorithms: [ALG] });
    if (payload.role !== "admin") return null;
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export const authCookie = {
  name: COOKIE_NAME,
  options: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_DURATION_DAYS * 24 * 60 * 60,
  },
};
