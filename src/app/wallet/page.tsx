"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
  Upload,
  Trash2,
  MessageCircle,
  Image as ImageIcon,
} from "lucide-react";
import { QrCodeImg } from "@/components/QrCodeImg";

function compressScreenshot(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxDim = 960;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported."));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.74));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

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
  supportPhone?: string;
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
    screenshot?: string;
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
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const handleScreenshotChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    setMessage(null);
    try {
      const compressed = await compressScreenshot(file);
      setScreenshot(compressed);
    } catch {
      setMessage({ type: "err", text: "Could not read screenshot. Please select a PNG or JPG image." });
    } finally {
      setUploadingImg(false);
      e.target.value = "";
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!screenshot && utr.trim().length < 8) {
      setMessage({
        type: "err",
        text: "Please upload your payment screenshot (easiest) or enter the UTR number.",
      });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/wallet/topup-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: validAmount,
          utr: utr.trim(),
          screenshot: screenshot || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: json.error || "Could not submit request." });
        return;
      }
      setUtr("");
      setScreenshot(null);
      setMessage({
        type: "ok",
        text: `Payment proof for ₹${validAmount} submitted! Your wallet will be credited right after quick verification.`,
      });
      await loadWallet();
    } catch {
      setMessage({ type: "err", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDigits = (data.supportPhone || "").replace(/\D/g, "");
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits.length === 10 ? `91${whatsappDigits}` : whatsappDigits}?text=${encodeURIComponent(
        `Hi SevaCraft Admin, I have paid ₹${validAmount} via UPI for my wallet.\nName: ${data.user.name}\nMobile: ${data.user.phone}${utr ? `\nUTR: ${utr}` : ""}`
      )}`
    : null;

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
                Scan QR with PhonePe / GPay / Paytm, complete payment, then upload the payment screenshot in Step 2.
              </p>
            </div>
          </div>
        </div>

        {/* Step 2: Upload Payment Screenshot (UTR Optional) */}
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
          <form onSubmit={handleSubmitProof} className="space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Step 2: Upload Payment Screenshot
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Just upload your GPay / PhonePe / Paytm payment screenshot after paying ₹{validAmount}. No need to search for UTR!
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

            {/* Screenshot Upload */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                Payment Screenshot (Recommended)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleScreenshotChange}
                className="sr-only"
              />

              {screenshot ? (
                <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 p-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={screenshot}
                      alt="Payment screenshot preview"
                      className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        Screenshot Attached ✓
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[11px] text-slate-500 underline cursor-pointer"
                      >
                        Change image
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScreenshot(null)}
                    className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    title="Remove screenshot"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={uploadingImg}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-4 px-4 rounded-xl border-2 border-dashed border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                >
                  {uploadingImg ? (
                    <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
                  ) : (
                    <Upload className="w-5 h-5 text-emerald-600" />
                  )}
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    {uploadingImg ? "Compressing screenshot..." : "Tap to Upload Payment Screenshot"}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    GPay, PhonePe, Paytm or Bank receipt image
                  </span>
                </button>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                UTR / Reference Number <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                value={utr}
                onChange={(e) => setUtr(e.target.value.toUpperCase())}
                placeholder="Optional — enter only if not uploading screenshot"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || uploadingImg}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Submit ₹{validAmount} Payment Proof
            </button>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 hover:bg-emerald-100/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <MessageCircle className="w-3.5 h-3.5" /> Need Instant Approval? Ping on WhatsApp
              </a>
            )}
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
                    <div className="flex items-center gap-2.5 min-w-0">
                      {r.screenshot ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={r.screenshot}
                          alt="Proof"
                          className="w-8 h-8 rounded-md object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-slate-400">
                          <ImageIcon className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-bold">₹{r.amount}</div>
                        <div className="text-[10px] font-mono text-slate-400 truncate">
                          {r.utr ? `UTR: ${r.utr}` : "Screenshot uploaded"}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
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
