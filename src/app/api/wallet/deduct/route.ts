import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { readAdminStore, writeAdminStore } from "@/lib/adminStore";
import { getAuthenticatedUser } from "@/lib/userAuth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const authUser = await getAuthenticatedUser();
  if (!authUser) {
    return NextResponse.json(
      { error: "Please sign in to unlock and download.", code: "AUTH_REQUIRED" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const serviceId = String(body?.serviceId || "").trim();
    const detail = String(body?.detail || "").slice(0, 100);

    const store = readAdminStore();
    const service = store.services.find((s) => s.id === serviceId);
    if (!service) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    if (!service.enabled) {
      return NextResponse.json({ error: "This service is currently disabled." }, { status: 403 });
    }
    if (!service.paymentRequired || service.price <= 0) {
      return NextResponse.json({ ok: true, free: true, newBalance: authUser.balance });
    }

    const user = store.users.find((u) => u.id === authUser.id);
    if (!user || user.status === "BLOCKED") {
      return NextResponse.json({ error: "Account not active." }, { status: 403 });
    }

    if (user.balance < service.price) {
      return NextResponse.json(
        {
          error: `Insufficient wallet balance. Available: ₹${user.balance}, Required: ₹${service.price}.`,
          code: "INSUFFICIENT_BALANCE",
          balance: user.balance,
          required: service.price,
        },
        { status: 402 }
      );
    }

    user.balance = Number((user.balance - service.price).toFixed(2));
    const txnId = `WLT_${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
    const now = new Date().toISOString();

    store.walletTxns.unshift({
      id: `tx_${crypto.randomBytes(6).toString("hex")}`,
      userId: user.id,
      userName: user.name,
      userPhone: user.phone,
      type: "DEBIT",
      amount: service.price,
      balanceAfter: user.balance,
      purpose: `${service.name}${detail ? ` (${detail})` : ""}`,
      referenceId: txnId,
      createdAt: now,
    });

    store.payments.unshift({
      id: `pay_${crypto.randomBytes(6).toString("hex")}`,
      orderId: txnId,
      paymentId: `WALLET_${user.phone}`,
      serviceId: service.id,
      serviceName: service.name,
      amount: service.price,
      status: "PAID",
      gateway: "SevaCraft Wallet",
      customerRef: `${user.name} (${user.phone})`,
      createdAt: now,
    });

    if (store.walletTxns.length > 2000) store.walletTxns = store.walletTxns.slice(0, 2000);
    if (store.payments.length > 1000) store.payments = store.payments.slice(0, 1000);
    writeAdminStore(store);

    return NextResponse.json({
      ok: true,
      txnId,
      deducted: service.price,
      newBalance: user.balance,
    });
  } catch (err) {
    console.error("wallet deduct error:", err);
    return NextResponse.json({ error: "Failed to process wallet deduction." }, { status: 500 });
  }
}
