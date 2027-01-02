import React from "react";
import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Terms &amp; Conditions</h1>
      <p>
        By accessing or using <strong>SevaCraft Studio</strong>, you agree to the following terms:
      </p>
      <ul className="list-disc pl-5 space-y-2 text-xs">
        <li><strong>Independent Utility:</strong> SevaCraft Studio is a private digital print-formatting tool and is not an official government portal.</li>
        <li><strong>User Responsibility:</strong> Users are solely responsible for the accuracy and lawful authorization of all data, photographs, and documents they enter or upload.</li>
        <li><strong>Pay-Per-Use License:</strong> Each completed payment unlocks watermark-free HD export (A4 PDF, Print, and PNG) for one specific card configuration. Modifying details or creating a new card requires a separate payment.</li>
        <li><strong>Prohibited Use:</strong> Forgery, impersonation, or creating fraudulent identity documents is strictly prohibited.</li>
      </ul>
      <div className="pt-2">
        <Link href="/" className="text-xs font-bold text-emerald-600 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
