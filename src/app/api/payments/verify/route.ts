import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { readAdminStore, writeAdminStore } from "@/lib/adminStore";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const orderId = String(body?.razorpay_order_id || "").trim();
    const paymentId = String(body?.razorpay_payment_id || "").trim();
    const signature = String(body?.razorpay_signature || "").trim();
    const serviceId = String(body?.serviceId || "").trim();
    const cardFingerprint = String(body?.cardFingerprint || "").trim();

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json({ error: "Missing Razorpay payment parameters." }, { status: 400 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    if (!keySecret) {
      return NextResponse.json({ error: "Gateway secret not configured." }, { status: 500 });
    }

    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf-8");
    const expBuf = Buffer.from(expected, "utf-8");
    const valid = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

    const store = readAdminStore();
    const idx = store.payments.findIndex((p) => p.orderId === orderId);

    if (!valid) {
      if (idx >= 0) {
        store.payments[idx].status = "FAILED";
        store.payments[idx].paymentId = paymentId;
        writeAdminStore(store);
      }
      return NextResponse.json({ error: "Invalid payment signature." }, { status: 400 });
    }

    if (idx >= 0) {
      store.payments[idx].status = "PAID";
      store.payments[idx].paymentId = paymentId;
    } else {
      const svc = store.services.find((s) => s.id === serviceId);
      store.payments.unshift({
        id: `pay_${crypto.randomBytes(6).toString("hex")}`,
        orderId,
        paymentId,
        serviceId: serviceId || "unknown",
        serviceName: svc?.name || serviceId || "Card Service",
        amount: svc?.price ?? 20,
        status: "PAID",
        gateway: (process.env.RAZORPAY_KEY_ID || "").startsWith("rzp_test_")
          ? "Razorpay (Test)"
          : "Razorpay",
        customerRef: "Verified Checkout",
        createdAt: new Date().toISOString(),
      });
    }
    writeAdminStore(store);

    // Issue a short-lived signed unlock token bound to this exact card fingerprint
    const unlockPayload = Buffer.from(
      JSON.stringify({
        orderId,
        paymentId,
        serviceId,
        fp: cardFingerprint,
        exp: Date.now() + 15 * 60 * 1000, // 15 min window for this exact card
      }),
      "utf-8"
    ).toString("base64url");

    const unlockSig = crypto
      .createHmac("sha256", store.auth.sessionSecret)
      .update(unlockPayload)
      .digest("base64url");

    return NextResponse.json({
      verified: true,
      orderId,
      paymentId,
      unlockToken: `${unlockPayload}.${unlockSig}`,
    });
  } catch (err) {
    console.error("verify-payment error:", err);
    return NextResponse.json({ error: "Payment verification failed." }, { status: 500 });
  }
}
