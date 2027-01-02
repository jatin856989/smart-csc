import React from "react";
import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">About SevaCraft Studio</h1>
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <strong>SevaCraft Studio</strong> is an independent digital document formatting and print-layout utility platform built for Village Level Entrepreneurs (VLEs), print shops, cyber cafes, and individuals across India.
      </p>
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        Our browser-based tools help users format self-provided details and uploaded PDF slips into clean, print-ready ISO CR80 (85.6 × 54 mm) PVC layouts, A4 multi-card print sheets, and 35 × 45 mm passport photo sheets.
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-4">
        Disclaimer: SevaCraft Studio is a private software utility and is not affiliated with, endorsed by, or operated by any Government of India department or state authority.
      </p>
      <div>
        <Link href="/" className="text-xs font-bold text-emerald-600 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
