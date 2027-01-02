import { NextResponse } from "next/server";
import { readAdminStore } from "@/lib/adminStore";
import { getAuthenticatedUser, sanitizeUser } from "@/lib/userAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  const store = readAdminStore();
  const transactions = store.walletTxns.filter((t) => t.userId === user.id).slice(0, 100);
  const topupRequests = store.topupRequests.filter((r) => r.userId === user.id).slice(0, 50);

  return NextResponse.json({
    authenticated: true,
    user: sanitizeUser(user),
    upi: store.upi,
    supportPhone: store.site.supportPhone || "",
    transactions,
    topupRequests,
  });
}
