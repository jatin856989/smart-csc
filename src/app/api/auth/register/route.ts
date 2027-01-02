import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashPassword, readAdminStore, writeAdminStore } from "@/lib/adminStore";
import {
  createUserSessionToken,
  normalizePhone,
  sanitizeUser,
  USER_COOKIE_NAME,
} from "@/lib/userAuth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body?.name || "").trim();
    const phone = normalizePhone(String(body?.phone || ""));
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (name.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    if (phone.length !== 10) {
      return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    const store = readAdminStore();
    if (store.users.some((u) => u.phone === phone)) {
      return NextResponse.json(
        { error: "An account with this mobile number already exists. Please sign in." },
        { status: 409 }
      );
    }

    const salt = crypto.randomBytes(16).toString("hex");
    const now = new Date().toISOString();
    const user = {
      id: `usr_${crypto.randomBytes(6).toString("hex")}`,
      name,
      phone,
      email,
      passwordSalt: salt,
      passwordHash: hashPassword(password, salt),
      balance: 0,
      status: "ACTIVE" as const,
      createdAt: now,
      lastLoginAt: now,
    };

    store.users.unshift(user);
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
    return NextResponse.json({ error: "Registration failed." }, { status: 400 });
  }
}
