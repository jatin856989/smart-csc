import React from "react";
import Link from "next/link";

export default function RefundPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Refund &amp; Cancellation Policy</h1>
      <p>
        <strong>SevaCraft Studio</strong> provides instant digital print-ready downloads unlocked immediately upon successful payment verification.
      </p>
      <ul className="list-disc pl-5 space-y-2 text-xs">
        <li><strong>No Refund After Delivery:</strong> Because digital card exports are delivered instantly upon payment, completed and delivered orders are generally non-refundable.</li>
        <li><strong>Failed or Duplicate Payments:</strong> If an amount is debited from your UPI/bank account but your card did not unlock due to a network error, or in case of a duplicate charge, please contact us within 48 hours with your Razorpay Payment ID.</li>
        <li><strong>Refund Timeline:</strong> Approved refunds are processed back to the original payment method within <strong>5–7 business days</strong>.</li>
      </ul>
      <div className="pt-2">
        <Link href="/legal/contact" className="text-xs font-bold text-emerald-600 hover:underline">
          Contact Support →
        </Link>
      </div>
    </div>
  );
}
