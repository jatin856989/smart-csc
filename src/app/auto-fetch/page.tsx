"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, Wallet, KeyRound, ShieldCheck, ArrowLeft, Lock } from "lucide-react";

const PHASE2_SERVICES = [
  { name: "AgriStack Farmer ID Auto-Fetch", desc: "Fetch Farmer ID & land records via Aadhaar + State API", estCost: "API Dependent" },
  { name: "PAN Verification & Comprehensive Fetch", desc: "Instant PAN holder details via Surepass / QuickeKYC", estCost: "₹1.50 – ₹3.50 / hit" },
  { name: "Aadhaar eKYC (OTP / DigiLocker)", desc: "Consent-based Aadhaar XML/PDF pull via API Setu / Sandbox", estCost: "₹1.50 – ₹3.25 / hit" },
  { name: "Voter ID (EPIC) Verification", desc: "Auto-fetch constituency & voter details by EPIC number", estCost: "₹1.50 – ₹3.00 / hit" },
  { name: "Vehicle RC & Driving Licence (Parivahan)", desc: "Full RC & DL details, owner name, chassis & validity", estCost: "₹2.00 – ₹3.70 / hit" },
  { name: "GSTIN, MSME Udyam & Bank Penny Drop", desc: "Business KYC & instant beneficiary verification", estCost: "₹1.50 – ₹5.00 / hit" },
];

export default function AutoFetchPhase2Page() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            <Sparkles className="w-3 h-3" /> PHASE 2 ROADMAP
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            Auto-Fetch KYC &amp; Retailer Wallet Hub
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Ready to be activated when you connect your third-party KYC API keys (QuickeKYC, Surepass, Sandbox, or API Setu).
          </p>
        </div>

        <Link
          href="/tools/farmer-id"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Use Free Manual Studios Now
        </Link>
      </div>

      {/* Phase 2 Architecture Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <Wallet className="w-5 h-5 text-emerald-600 mb-2.5" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Retailer &amp; Distributor Wallets</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Prepaid UPI/Razorpay recharge, per-service fee control, ledger history, and instant auto-refund if an API fails.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <KeyRound className="w-5 h-5 text-sky-600 mb-2.5" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Pluggable Admin API Config</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Paste API keys &amp; endpoints for QuickeKYC, Surepass, or Sandbox directly from Admin Panel without touching code.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <ShieldCheck className="w-5 h-5 text-violet-600 mb-2.5" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Direct Auto-Fill Into Card Studios</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Fetched JSON populates the exact same CR80 card studios you already have today — zero duplicate UI needed.
          </p>
        </div>
      </div>

      {/* Upcoming Services Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          Planned Auto-Fetch Integrations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PHASE2_SERVICES.map((svc) => (
            <div
              key={svc.name}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-start justify-between gap-3 bg-slate-50/50 dark:bg-slate-950/50"
            >
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">{svc.name}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{svc.desc}</div>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <Lock className="w-3 h-3" /> {svc.estCost}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
