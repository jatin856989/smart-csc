"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Printer,
  FileDown,
  Image as ImageIcon,
  Loader2,
  Lock,
  CheckCircle2,
  Wallet,
  LogIn,
} from "lucide-react";
import { downloadCardsAsA4Pdf, downloadNodeAsPng, printCards } from "@/lib/cardExport";
import type { ServicePaymentState } from "@/lib/useServicePayment";

interface CardActionToolbarProps {
  frontRef: React.RefObject<HTMLDivElement | null>;
  backRef: React.RefObject<HTMLDivElement | null>;
  filePrefix: string;
  payment?: ServicePaymentState;
}

export function CardActionToolbar({
  frontRef,
  backRef,
  filePrefix,
  payment,
}: CardActionToolbarProps) {
  const [busy, setBusy] = useState<string | null>(null);

  const safePrefix =
    filePrefix.replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^_+|_+$/g, "") || "SevaCraft_Card";

  const isLocked = Boolean(payment?.isLocked);
  const price = payment?.price ?? 0;

  const trackUsage = (action: "print" | "pdf" | "png_front" | "png_back") => {
    try {
      const slug =
        typeof window !== "undefined"
          ? window.location.pathname.replace(/^\/tools\//, "").split("/")[0] || "card-studio"
          : "card-studio";
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: slug,
          serviceName:
            payment?.serviceName ||
            slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          action,
          detail: payment?.lastPaymentId
            ? `${safePrefix} · Wallet (${payment.lastPaymentId})`
            : safePrefix,
        }),
      }).catch(() => {});
    } catch {
      // ignore tracking errors
    }
  };

  const runAction = async (
    key: "print" | "pdf" | "png_front" | "png_back",
    fn: () => Promise<void>
  ) => {
    if (payment?.isLocked) {
      const paid = await payment.startPayment(safePrefix);
      if (!paid) return;
      await new Promise((r) => setTimeout(r, 120));
    }

    try {
      setBusy(key);
      await fn();
      trackUsage(key);
    } catch (err) {
      console.error(err);
      alert("Export failed. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-2 w-full sm:w-auto">
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
        {/* Primary Wallet Unlock / Auth / Top-up CTA when locked */}
        {isLocked && payment && !payment.authenticated && (
          <button
            type="button"
            onClick={() => payment.startPayment(safePrefix)}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-600/20 transition cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In to Unlock (₹{price})
          </button>
        )}

        {isLocked && payment && payment.authenticated && payment.needsTopup && (
          <Link
            href="/wallet"
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm transition"
          >
            <Wallet className="w-3.5 h-3.5" />
            Add Money (Bal ₹{payment.walletBalance} / Need ₹{price})
          </Link>
        )}

        {isLocked && payment && payment.authenticated && !payment.needsTopup && (
          <button
            type="button"
            disabled={payment.paying || !!busy}
            onClick={() => payment.startPayment(safePrefix)}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-600/20 disabled:opacity-60 transition cursor-pointer"
          >
            {payment.paying ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Wallet className="w-3.5 h-3.5" />
            )}
            {payment.paying ? "Deducting..." : `Pay ₹${price} from Wallet`}
          </button>
        )}

        {!isLocked && payment?.paymentRequired && payment.price > 0 && (
          <span className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Unlocked for this card
          </span>
        )}

        <button
          type="button"
          disabled={!!busy || payment?.paying}
          onClick={() =>
            runAction("print", async () => {
              if (!frontRef.current || !backRef.current) return;
              await printCards(frontRef.current, backRef.current, safePrefix);
            })
          }
          className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-60 transition cursor-pointer"
        >
          {busy === "print" ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : isLocked ? (
            <Lock className="w-3.5 h-3.5" />
          ) : (
            <Printer className="w-3.5 h-3.5" />
          )}
          Print CR80
        </button>

        <button
          type="button"
          disabled={!!busy || payment?.paying}
          onClick={() =>
            runAction("pdf", async () => {
              if (!frontRef.current || !backRef.current) return;
              await downloadCardsAsA4Pdf(frontRef.current, backRef.current, `${safePrefix}_A4.pdf`);
            })
          }
          className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 text-white shadow-sm disabled:opacity-60 transition cursor-pointer"
        >
          {busy === "pdf" ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : isLocked ? (
            <Lock className="w-3.5 h-3.5" />
          ) : (
            <FileDown className="w-3.5 h-3.5" />
          )}
          Download A4 PDF
        </button>

        <button
          type="button"
          disabled={!!busy || payment?.paying}
          onClick={() =>
            runAction("png_front", async () => {
              if (!frontRef.current) return;
              await downloadNodeAsPng(frontRef.current, `${safePrefix}_Front.png`);
            })
          }
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 disabled:opacity-60 transition cursor-pointer"
        >
          {busy === "png_front" ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : isLocked ? (
            <Lock className="w-3 h-3 opacity-70" />
          ) : (
            <ImageIcon className="w-3.5 h-3.5" />
          )}
          Front PNG
        </button>

        <button
          type="button"
          disabled={!!busy || payment?.paying}
          onClick={() =>
            runAction("png_back", async () => {
              if (!backRef.current) return;
              await downloadNodeAsPng(backRef.current, `${safePrefix}_Back.png`);
            })
          }
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 disabled:opacity-60 transition cursor-pointer"
        >
          {busy === "png_back" ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : isLocked ? (
            <Lock className="w-3 h-3 opacity-70" />
          ) : (
            <ImageIcon className="w-3.5 h-3.5" />
          )}
          Back PNG
        </button>
      </div>

      {payment?.error && (
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-rose-600 dark:text-rose-400">
          <span>{payment.error}</span>
          {payment.needsTopup && (
            <Link href="/wallet" className="underline font-bold text-emerald-600">
              Add Money via UPI QR →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
