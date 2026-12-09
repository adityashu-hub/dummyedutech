import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const COOKIE = "bk_session";
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET ?? "");

export async function createSession(userId: string) {
  const token = await new SignJWT({ uid: userId }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("30d").sign(secret());
  cookies().set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export function destroySession() { cookies().delete(COOKIE); }

export async function currentUserId() {
  const t = cookies().get(COOKIE)?.value;
  if (!t || !process.env.AUTH_SECRET) return null;
  try {
    const { payload } = await jwtVerify(t, secret());
    return typeof payload.uid === "string" ? payload.uid : null;
  } catch { return null; }
}
