import { NextRequest, NextResponse } from "next/server";
import { readAdminStore, UsageLog, writeAdminStore } from "@/lib/adminStore";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const serviceId = String(body?.serviceId || "unknown").slice(0, 60);
    const serviceName = String(body?.serviceName || serviceId).slice(0, 80);
    const action = (body?.action || "pdf") as UsageLog["action"];
    const detail = String(body?.detail || "").slice(0, 140);

    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : req.headers.get("x-real-ip") || "visitor";

    const store = readAdminStore();
    store.usageLogs.unshift({
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      serviceId,
      serviceName,
      action,
      detail,
      ip,
    });
    if (store.usageLogs.length > 1000) {
      store.usageLogs = store.usageLogs.slice(0, 1000);
    }
    writeAdminStore(store);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
