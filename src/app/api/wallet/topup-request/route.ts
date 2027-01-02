import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { readAdminStore, writeAdminStore } from "@/lib/adminStore";
import { getAuthenticatedUser } from "@/lib/userAuth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const amount = Math.round(Number(body?.amount) || 0);
    const utr = String(body?.utr || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    const store = readAdminStore();
    const minTopup = store.upi.minTopup || 10;

    if (amount < minTopup || amount > 50000) {
      return NextResponse.json(
        { error: `Amount must be between ₹${minTopup} and ₹50,000.` },
        { status: 400 }
      );
    }
    if (utr.length < 10 || utr.length > 24) {
      return NextResponse.json(
        { error: "Please enter a valid 12-digit UPI UTR / Reference Number." },
        { status: 400 }
      );
    }

    const duplicate = store.topupRequests.some(
      (r) => r.utr === utr && (r.status === "PENDING" || r.status === "APPROVED")
    );
    if (duplicate) {
      return NextResponse.json(
        { error: "This UTR number has already been submitted. Please check your status below." },
        { status: 409 }
      );
    }

    const request = {
      id: `top_${crypto.randomBytes(6).toString("hex")}`,
      userId: user.id,
      userName: user.name,
      userPhone: user.phone,
      amount,
      utr,
      status: "PENDING" as const,
      note: "",
      createdAt: new Date().toISOString(),
    };

    store.topupRequests.unshift(request);
    if (store.topupRequests.length > 1000) {
      store.topupRequests = store.topupRequests.slice(0, 1000);
    }
    writeAdminStore(store);

    return NextResponse.json({ ok: true, request });
  } catch {
    return NextResponse.json({ error: "Failed to submit top-up request." }, { status: 400 });
  }
}
