import React from "react";
import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Privacy Policy</h1>
      <p>
        At <strong>SevaCraft Studio</strong>, user privacy is our top priority. All card layouts, uploaded photos, signatures, and PDF slip parsing happen <strong>100% locally inside your web browser</strong>.
      </p>
      <ul className="list-disc pl-5 space-y-2 text-xs">
        <li><strong>Zero Personal Document Storage:</strong> We do not upload, store, or retain your Aadhaar number, PAN, Farmer ID, photographs, signatures, or generated card PDFs on our servers.</li>
        <li><strong>Payment Processing:</strong> All payments are processed securely by <strong>Razorpay</strong> (PCI-DSS compliant). We only store the Order ID, Payment ID, service name, amount, and payment status for accounting and support.</li>
        <li><strong>Usage Analytics:</strong> We record basic non-sensitive service counters (such as service used and timestamp) to monitor system uptime.</li>
      </ul>
      <div className="pt-2">
        <Link href="/" className="text-xs font-bold text-emerald-600 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
