"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Phone, Clock } from "lucide-react";

export default function ContactPage() {
  const [phone, setPhone] = useState("+91-XXXXXXXXXX");
  const [email, setEmail] = useState("support@sevacraft.in");

  useEffect(() => {
    fetch("/api/public-config", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cfg?.site?.supportPhone) setPhone(cfg.site.supportPhone);
        if (cfg?.site?.supportEmail) setEmail(cfg.site.supportEmail);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Contact Us</h1>
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        Need help with a payment, failed download, or technical issue? Reach out to our support team with your Razorpay Payment ID or Order ID.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3">
          <Phone className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">Phone / WhatsApp Support</div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{phone}</div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3">
          <Mail className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">Email Support</div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{email}</div>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4 flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400">
        <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
        Support Hours: Monday to Saturday, 10:00 AM – 6:00 PM IST.
      </div>

      <div>
        <Link href="/" className="text-xs font-bold text-emerald-600 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
