import crypto from "crypto";
import { cookies } from "next/headers";
import { hashPassword, readAdminStore, UserAccount } from "./adminStore";

export const USER_COOKIE_NAME = "sevacraft_user_session";
const USER_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function sign(payloadB64: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(`usr:${payloadB64}`).digest("base64url");
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function createUserSessionToken(userId: string): string {
  const store = readAdminStore();
  const payload = JSON.stringify({ id: userId, exp: Date.now() + USER_SESSION_TTL_MS });
  const b64 = Buffer.from(payload, "utf-8").toString("base64url");
  return `${b64}.${sign(b64, store.auth.sessionSecret)}`;
}

export function verifyUserPassword(user: UserAccount, password: string): boolean {
  const computed = hashPassword(password, user.passwordSalt);
  const a = Buffer.from(computed, "hex");
  const b = Buffer.from(user.passwordHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function getAuthenticatedUser(): Promise<UserAccount | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(USER_COOKIE_NAME)?.value;
  if (!token || !token.includes(".")) return null;

  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;

  const store = readAdminStore();
  const expected = sign(b64, store.auth.sessionSecret);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(b64, "base64url").toString("utf-8")) as {
      id?: string;
      exp?: number;
    };
    if (!parsed.id || !parsed.exp || Date.now() > parsed.exp) return null;
    const user = store.users.find((u) => u.id === parsed.id);
    if (!user || user.status === "BLOCKED") return null;
    return user;
  } catch {
    return null;
  }
}

export function sanitizeUser(user: UserAccount) {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    balance: user.balance,
    status: user.status,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}
