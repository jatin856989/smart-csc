"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  Copy,
  Check,
  Smartphone,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Loader2,
  LogIn,
} from "lucide-react";
import { QrCodeImg } from "@/components/QrCodeImg";

interface WalletMeResponse {
  authenticated: boolean;
  user: {
    id: string;
    name: string;
    phone: string;
    email: string;
    balance: number;
  } | null;
  upi?: {
    upiId: string;
    payeeName: string;
    minTopup: number;
    quickAmounts: number[];
  };
  transactions?: {
    id: string;
    type: "CREDIT" | "DEBIT";
    amount: number;
    balanceAfter: number;
    purpose: string;
    referenceId: string;
    createdAt: string;
  }[];
  topupRequests?: {
    id: string;
    amount: number;
    utr: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    note: string;
    createdAt: string;
  }[];
}

export default function WalletPage() {
  const [data, setData] = useState<WalletMeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState<number>(200);
  const [utr, setUtr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadWallet = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const json: WalletMeResponse = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-xs text-slate-400">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
        Loading your wallet...
      </div>
    );
  }

  if (!data?.authenticated || !data.user) {
    return (
      <div className="max-w-md mx-auto my-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mx-auto">
          <Wallet className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Sign In to Access Your Wallet
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Create a free SevaCraft account or sign in to add balance via UPI QR and generate HD PVC cards in 1 click.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/login?next=/wallet"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
          >
            <LogIn className="w-3.5 h-3.5" /> Sign In
          </Link>
          <Link
            href="/register?next=/wallet"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
          >
            Register
          </Link>
        </div>
      </div>
    );
  }

  const upiId = data.upi?.upiId || "jatinbansal1936@okicici";
  const payeeName = data.upi?.payeeName || "SevaCraft Studio";
  const quickAmounts = data.upi?.quickAmounts || [100, 200, 300, 500, 1000];
  const minTopup = data.upi?.minTopup || 10;

  const validAmount = Number.isFinite(amount) && amount >= minTopup ? amount : minTopup;
  const upiNote = `SevaCraft ${data.user.phone}`;
  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
    payeeName
  )}&am=${validAmount}&cu=INR&tn=${encodeURIComponent(upiNote)}`;

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/wallet/topup-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: validAmount, utr }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: json.error || "Could not submit request." });
        return;
      }
      setUtr("");
      setMessage({
        type: "ok",
        text: `Top-up request for ₹${validAmount} (UTR: ${json.request.utr}) submitted! Balance will be credited right after verification.`,
      });
      await loadWallet();
    } catch {
      setMessage({ type: "err", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Balance Card */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div>
          <div className="text-xs text-emerald-300 font-semibold">
            {data.user.name} · {data.user.phone}
          </div>
          <div className="text-xs text-emerald-100/75 mt-2">Available Wallet Balance</div>
          <div className="text-3xl sm:text-4xl font-black tracking-tight mt-0.5">
            ₹{data.user.balance.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadWallet}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Balance
          </button>
          <Link
            href="/tools/farmer-id"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold"
          >
            Use Balance on Farmer ID →
          </Link>
        </div>
      </div>

      {/* Add Money via UPI QR + UTR Submit */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Step 1: Select Amount & Scan UPI QR */}
        <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Step 1: Select Amount &amp; Scan UPI QR
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pay using Google Pay, PhonePe, Paytm, or any UPI app (0% extra fee).
            </p>
          </div>

          {/* Quick Select Chips + Custom Input */}
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {quickAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmount(amt)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    amount === amt
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                      : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700 hover:border-emerald-400"
                  }`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 shrink-0">
                Or Custom Amount (₹):
              </label>
              <input
                type="number"
                min={minTopup}
                max={50000}
                value={amount || ""}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                placeholder={`Min ₹${minTopup}`}
                className="w-36 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Dynamic QR Box */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row items-center gap-5">
            <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm shrink-0">
              <QrCodeImg value={upiUri} size={175} />
            </div>

            <div className="space-y-3 text-center sm:text-left min-w-0 flex-1">
              <div>
                <div className="text-[11px] font-semibold text-slate-500">Paying To</div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">{payeeName}</div>
                <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono">
                  <span className="truncate">{upiId}</span>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="text-emerald-600 hover:text-emerald-700 cursor-pointer"
                    title="Copy UPI ID"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="text-sm font-extrabold text-emerald-600">
                Exact QR Amount: ₹{validAmount}
              </div>

              <a
                href={upiUri}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white dark:text-slate-900 text-white text-xs font-bold shadow-sm sm:hidden"
              >
                <Smartphone className="w-3.5 h-3.5" /> Pay ₹{validAmount} via UPI App
              </a>
              <p className="text-[11px] text-slate-500">
                Scan QR with PhonePe / GPay / Paytm, complete payment, then enter the 12-digit UTR number in Step 2.
              </p>
            </div>
          </div>
        </div>

        {/* Step 2: Submit 12-Digit UTR */}
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
          <form onSubmit={handleSubmitUtr} className="space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Step 2: Submit UTR / Ref No.
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter the 12-digit UPI Transaction / UTR number after paying ₹{validAmount}.
              </p>
            </div>

            {message && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs font-medium border ${
                  message.type === "ok"
                    ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                    : "bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300"
                }`}
              >
                {message.text}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Paid Amount (₹)
              </label>
              <input
                readOnly
                value={`₹${validAmount}`}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 text-sm font-bold text-emerald-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                12-Digit UPI UTR / Reference Number *
              </label>
              <input
                required
                value={utr}
                onChange={(e) => setUtr(e.target.value.toUpperCase())}
                placeholder="e.g. 412398765432"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Submit ₹{validAmount} Top-Up Request
            </button>
          </form>

          {/* Recent Topup Requests Status */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Recent Recharge Requests
            </div>
            {!data.topupRequests?.length ? (
              <p className="text-[11px] text-slate-400">No recharge requests submitted yet.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {data.topupRequests.slice(0, 5).map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold">₹{r.amount}</div>
                      <div className="text-[10px] font-mono text-slate-400 truncate">UTR: {r.utr}</div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        r.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-700"
                          : r.status === "REJECTED"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {r.status === "APPROVED" ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : r.status === "REJECTED" ? (
                        <XCircle className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Wallet Passbook Ledger */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
          Wallet Passbook &amp; Transaction History
        </h2>
        {!data.transactions?.length ? (
          <p className="text-xs text-slate-400 py-6 text-center">
            No wallet transactions yet. Add money via UPI QR above to get started.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.transactions.map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      tx.type === "CREDIT"
                        ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950"
                        : "bg-rose-50 text-rose-600 dark:bg-rose-950"
                    }`}
                  >
                    {tx.type === "CREDIT" ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white truncate">{tx.purpose}</div>
                    <div className="text-[11px] text-slate-400">
                      Ref: {tx.referenceId} · {new Date(tx.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div
                    className={`font-extrabold ${
                      tx.type === "CREDIT" ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {tx.type === "CREDIT" ? "+" : "-"}₹{tx.amount}
                  </div>
                  <div className="text-[10px] text-slate-400">Bal: ₹{tx.balanceAfter}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
