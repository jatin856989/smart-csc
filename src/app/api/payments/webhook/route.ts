import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { readAdminStore, writeAdminStore } from "@/lib/adminStore";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
    const sigHeader = req.headers.get("x-razorpay-signature") || "";

    if (webhookSecret) {
      const expected = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");
      const a = Buffer.from(sigHeader);
      const b = Buffer.from(expected);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
      }
    }

    const event = JSON.parse(rawBody);
    const eventType: string = event?.event || "";
    const paymentEntity = event?.payload?.payment?.entity;

    if (paymentEntity?.order_id) {
      const store = readAdminStore();
      const idx = store.payments.findIndex((p) => p.orderId === paymentEntity.order_id);
      if (idx >= 0) {
        store.payments[idx].paymentId = paymentEntity.id || store.payments[idx].paymentId;
        if (eventType === "payment.captured" || eventType === "order.paid") {
          store.payments[idx].status = "PAID";
        } else if (eventType === "payment.failed") {
          store.payments[idx].status = "FAILED";
        } else if (eventType === "refund.created" || eventType === "refund.processed") {
          store.payments[idx].status = "REFUNDED";
        }
        if (paymentEntity.contact) {
          store.payments[idx].customerRef = paymentEntity.contact;
        }
        writeAdminStore(store);
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("webhook error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 400 });
  }
}
