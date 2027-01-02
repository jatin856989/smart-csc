import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import {
  appendAuditLog,
  hashPassword,
  PaymentRecord,
  readAdminStore,
  writeAdminStore,
} from "@/lib/adminStore";
import { sanitizeUser } from "@/lib/userAuth";

export const dynamic = "force-dynamic";

function buildAdminResponse(store: ReturnType<typeof readAdminStore>) {
  return {
    username: store.auth.username,
    site: store.site,
    upi: store.upi,
    banner: store.banner,
    popup: store.popup,
    services: store.services,
    users: store.users.map(sanitizeUser),
    topupRequests: store.topupRequests,
    walletTxns: store.walletTxns,
    usageLogs: store.usageLogs,
    payments: store.payments,
    auditLogs: store.auditLogs,
  };
}

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = readAdminStore();
  return NextResponse.json(buildAdminResponse(store));
}

export async function PATCH(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const store = readAdminStore();

    if (body.site) {
      store.site = { ...store.site, ...body.site };
      appendAuditLog(
        store,
        admin.username,
        "SITE_UPDATED",
        `Updated portal settings (Maintenance: ${store.site.maintenanceMode ? "ON" : "OFF"})`
      );
    }

    if (body.upi) {
      store.upi = { ...store.upi, ...body.upi };
      appendAuditLog(
        store,
        admin.username,
        "UPI_UPDATED",
        `Updated UPI ID to ${store.upi.upiId} (${store.upi.payeeName})`
      );
    }

    if (body.banner) {
      store.banner = { ...store.banner, ...body.banner };
      appendAuditLog(
        store,
        admin.username,
        "BANNER_UPDATED",
        `Banner ${store.banner.enabled ? "ENABLED" : "DISABLED"}: "${store.banner.text.slice(0, 60)}"`
      );
    }

    if (body.popup) {
      store.popup = { ...store.popup, ...body.popup };
      appendAuditLog(
        store,
        admin.username,
        "POPUP_UPDATED",
        `Popup Notice ${store.popup.enabled ? "ENABLED" : "DISABLED"}: "${store.popup.title}"`
      );
    }

    if (Array.isArray(body.services)) {
      store.services = body.services;
      appendAuditLog(store, admin.username, "SERVICES_UPDATED", "Updated service toggles and pricing");
    }

    if (body.approveTopup?.id) {
      const topup = store.topupRequests.find((r) => r.id === body.approveTopup.id);
      if (!topup) {
        return NextResponse.json({ error: "Top-up request not found." }, { status: 404 });
      }
      if (topup.status !== "PENDING") {
        return NextResponse.json({ error: "Request already processed." }, { status: 400 });
      }
      const user = store.users.find((u) => u.id === topup.userId);
      if (!user) {
        return NextResponse.json({ error: "User account not found." }, { status: 404 });
      }

      const now = new Date().toISOString();
      const refLabel = topup.utr || topup.id;
      topup.status = "APPROVED";
      topup.processedAt = now;
      topup.note = String(body.approveTopup.note || "Approved by Admin");
      user.balance = Number((user.balance + topup.amount).toFixed(2));

      store.walletTxns.unshift({
        id: `tx_${crypto.randomBytes(6).toString("hex")}`,
        userId: user.id,
        userName: user.name,
        userPhone: user.phone,
        type: "CREDIT",
        amount: topup.amount,
        balanceAfter: user.balance,
        purpose: topup.utr
          ? `UPI Wallet Top-Up (UTR: ${topup.utr})`
          : "UPI Wallet Top-Up (Screenshot Verified)",
        referenceId: refLabel,
        createdAt: now,
      });

      store.payments.unshift({
        id: `pay_${crypto.randomBytes(6).toString("hex")}`,
        orderId: topup.id,
        paymentId: refLabel,
        serviceId: "wallet-topup",
        serviceName: "Wallet Recharge (UPI)",
        amount: topup.amount,
        status: "PAID",
        gateway: `Direct UPI (${store.upi.upiId})`,
        customerRef: `${user.name} (${user.phone})`,
        createdAt: now,
      });

      appendAuditLog(
        store,
        admin.username,
        "TOPUP_APPROVED",
        `Approved ₹${topup.amount} for ${user.name} (${user.phone}), Ref: ${refLabel}`
      );
    }

    if (body.rejectTopup?.id) {
      const topup = store.topupRequests.find((r) => r.id === body.rejectTopup.id);
      if (!topup) {
        return NextResponse.json({ error: "Top-up request not found." }, { status: 404 });
      }
      if (topup.status !== "PENDING") {
        return NextResponse.json({ error: "Request already processed." }, { status: 400 });
      }
      topup.status = "REJECTED";
      topup.processedAt = new Date().toISOString();
      topup.note = String(body.rejectTopup.note || "Payment not found / invalid UTR");
      appendAuditLog(
        store,
        admin.username,
        "TOPUP_REJECTED",
        `Rejected ₹${topup.amount} for ${topup.userName} (UTR ${topup.utr})`
      );
    }

    if (body.adjustWallet) {
      const { userId, type, amount, note } = body.adjustWallet;
      const amt = Math.round(Number(amount) || 0);
      const user = store.users.find((u) => u.id === userId);
      if (!user || amt <= 0) {
        return NextResponse.json({ error: "Invalid user or amount." }, { status: 400 });
      }
      const isDebit = type === "DEBIT";
      if (isDebit && user.balance < amt) {
        return NextResponse.json({ error: "User balance is lower than debit amount." }, { status: 400 });
      }
      user.balance = Number((isDebit ? user.balance - amt : user.balance + amt).toFixed(2));
      const now = new Date().toISOString();
      const ref = `ADM_${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

      store.walletTxns.unshift({
        id: `tx_${crypto.randomBytes(6).toString("hex")}`,
        userId: user.id,
        userName: user.name,
        userPhone: user.phone,
        type: isDebit ? "DEBIT" : "CREDIT",
        amount: amt,
        balanceAfter: user.balance,
        purpose: String(note || (isDebit ? "Admin Debit" : "Admin Wallet Credit")),
        referenceId: ref,
        createdAt: now,
      });

      appendAuditLog(
        store,
        admin.username,
        isDebit ? "WALLET_DEBIT" : "WALLET_CREDIT",
        `${isDebit ? "Debited" : "Credited"} ₹${amt} for ${user.name} (${user.phone})`
      );
    }

    if (body.toggleUserStatus?.userId) {
      const user = store.users.find((u) => u.id === body.toggleUserStatus.userId);
      if (user) {
        user.status = user.status === "ACTIVE" ? "BLOCKED" : "ACTIVE";
        appendAuditLog(
          store,
          admin.username,
          "USER_STATUS",
          `Set ${user.name} (${user.phone}) to ${user.status}`
        );
      }
    }

    if (body.addPayment) {
      const p = body.addPayment;
      const entry: PaymentRecord = {
        id: `pay_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        orderId: String(p.orderId || `ORD_${Date.now()}`),
        paymentId: String(p.paymentId || `TXN_${Math.random().toString(36).slice(2, 10).toUpperCase()}`),
        serviceId: String(p.serviceId || "farmer-id"),
        serviceName: String(p.serviceName || "Farmer ID Card (AgriStack)"),
        amount: Number(p.amount) || 20,
        status: (p.status as PaymentRecord["status"]) || "PAID",
        gateway: String(p.gateway || "Direct UPI"),
        customerRef: String(p.customerRef || "Walk-in / Guest"),
        createdAt: new Date().toISOString(),
      };
      store.payments.unshift(entry);
      appendAuditLog(
        store,
        admin.username,
        "PAYMENT_RECORDED",
        `Recorded ₹${entry.amount} (${entry.status}) for ${entry.serviceName}`
      );
    }

    if (body.clearUsageLogs) {
      store.usageLogs = [];
      appendAuditLog(store, admin.username, "LOGS_CLEARED", "Cleared usage & generation logs");
    }

    if (body.changePassword) {
      const { currentPassword, newPassword } = body.changePassword;
      const curHash = hashPassword(String(currentPassword || ""), store.auth.passwordSalt);
      if (curHash !== store.auth.passwordHash) {
        return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
      }
      if (!newPassword || String(newPassword).length < 6) {
        return NextResponse.json({ error: "New password must be at least 6 characters." }, { status: 400 });
      }
      const newSalt = crypto.randomBytes(16).toString("hex");
      store.auth.passwordSalt = newSalt;
      store.auth.passwordHash = hashPassword(String(newPassword), newSalt);
      appendAuditLog(store, admin.username, "PASSWORD_CHANGED", "Admin password updated");
    }

    writeAdminStore(store);

    return NextResponse.json({ ok: true, ...buildAdminResponse(store) });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
