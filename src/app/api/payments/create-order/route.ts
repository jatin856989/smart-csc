import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { readAdminStore, writeAdminStore } from "@/lib/adminStore";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const serviceId = String(body?.serviceId || "").trim();
    const customerRef = String(body?.customerRef || "Guest").slice(0, 80);

    const store = readAdminStore();
    const service = store.services.find((s) => s.id === serviceId);
    if (!service) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    if (!service.enabled) {
      return NextResponse.json({ error: "This service is currently disabled." }, { status: 403 });
    }
    if (!service.paymentRequired || service.price <= 0) {
      return NextResponse.json({ free: true, serviceId, serviceName: service.name });
    }

    const keyId = process.env.RAZORPAY_KEY_ID || "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Payment gateway keys are not configured on the server." },
        { status: 500 }
      );
    }

    const amountPaise = Math.round(service.price * 100);
    const receipt = `sc_${serviceId.slice(0, 12)}_${Date.now()}`;
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt,
        notes: {
          serviceId: service.id,
          serviceName: service.name,
        },
      }),
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok || !rzpData?.id) {
      console.error("Razorpay order creation failed:", rzpData);
      return NextResponse.json(
        { error: rzpData?.error?.description || "Unable to initialize Razorpay order." },
        { status: 502 }
      );
    }

    const mode = keyId.startsWith("rzp_test_") ? "Razorpay (Test)" : "Razorpay";
    store.payments.unshift({
      id: `pay_${crypto.randomBytes(6).toString("hex")}`,
      orderId: rzpData.id,
      paymentId: "—",
      serviceId: service.id,
      serviceName: service.name,
      amount: service.price,
      status: "PENDING",
      gateway: mode,
      customerRef,
      createdAt: new Date().toISOString(),
    });
    if (store.payments.length > 1000) {
      store.payments = store.payments.slice(0, 1000);
    }
    writeAdminStore(store);

    return NextResponse.json({
      free: false,
      orderId: rzpData.id,
      amount: amountPaise,
      amountInr: service.price,
      currency: "INR",
      keyId,
      serviceId: service.id,
      serviceName: service.name,
      brandName: store.site.brandName || "SevaCraft Studio",
      isTestMode: keyId.startsWith("rzp_test_"),
    });
  } catch (err) {
    console.error("create-order error:", err);
    return NextResponse.json({ error: "Failed to create payment order." }, { status: 500 });
  }
}
