import { NextRequest, NextResponse } from "next/server";
import { readAdminStore, writeAdminStore } from "@/lib/adminStore";
import {
  createUserSessionToken,
  normalizePhone,
  sanitizeUser,
  USER_COOKIE_NAME,
  verifyUserPassword,
} from "@/lib/userAuth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = String(body?.identifier || body?.phone || "").trim();
    const password = String(body?.password || "");

    const phone = normalizePhone(identifier);
    const email = identifier.toLowerCase();

    const store = readAdminStore();
    const user = store.users.find(
      (u) => (phone.length === 10 && u.phone === phone) || (email.includes("@") && u.email === email)
    );

    if (!user || !verifyUserPassword(user, password)) {
      return NextResponse.json({ error: "Invalid mobile/email or password." }, { status: 401 });
    }
    if (user.status === "BLOCKED") {
      return NextResponse.json(
        { error: "Your account has been suspended. Please contact support." },
        { status: 403 }
      );
    }

    user.lastLoginAt = new Date().toISOString();
    writeAdminStore(store);

    const token = createUserSessionToken(user.id);
    const res = NextResponse.json({ ok: true, user: sanitizeUser(user) });
    res.cookies.set(USER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.COOKIE_SECURE === "true",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 400 });
  }
}
