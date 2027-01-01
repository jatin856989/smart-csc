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

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const store = readAdminStore();
  return NextResponse.json({
    username: store.auth.username,
    site: store.site,
    banner: store.banner,
    popup: store.popup,
    services: store.services,
    usageLogs: store.usageLogs,
    payments: store.payments,
    auditLogs: store.auditLogs,
  });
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
        gateway: String(p.gateway || "Manual / UPI"),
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

    return NextResponse.json({
      ok: true,
      site: store.site,
      banner: store.banner,
      popup: store.popup,
      services: store.services,
      usageLogs: store.usageLogs,
      payments: store.payments,
      auditLogs: store.auditLogs,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
