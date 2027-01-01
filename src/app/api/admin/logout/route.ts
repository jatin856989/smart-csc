import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, getAuthenticatedAdmin } from "@/lib/adminAuth";
import { appendAuditLog, readAdminStore, writeAdminStore } from "@/lib/adminStore";

export const dynamic = "force-dynamic";

export async function POST() {
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    const store = readAdminStore();
    appendAuditLog(store, admin.username, "LOGOUT", "Admin signed out");
    writeAdminStore(store);
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
