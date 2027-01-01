import crypto from "crypto";
import { cookies } from "next/headers";
import { hashPassword, readAdminStore } from "./adminStore";

export const ADMIN_COOKIE_NAME = "sevacraft_admin_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function signPayload(payloadB64: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function verifyCredentials(username: string, password: string): boolean {
  const store = readAdminStore();
  if (username.trim() !== store.auth.username) return false;
  const computed = hashPassword(password, store.auth.passwordSalt);
  const a = Buffer.from(computed, "hex");
  const b = Buffer.from(store.auth.passwordHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createAdminSessionToken(username: string): string {
  const store = readAdminStore();
  const payload = JSON.stringify({
    u: username,
    exp: Date.now() + SESSION_TTL_MS,
  });
  const payloadB64 = Buffer.from(payload, "utf-8").toString("base64url");
  const sig = signPayload(payloadB64, store.auth.sessionSecret);
  return `${payloadB64}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): { username: string } | null {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  const store = readAdminStore();
  const expected = signPayload(payloadB64, store.auth.sessionSecret);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf-8")) as {
      u?: string;
      exp?: number;
    };
    if (!parsed.u || !parsed.exp || Date.now() > parsed.exp) return null;
    return { username: parsed.u };
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin(): Promise<{ username: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
