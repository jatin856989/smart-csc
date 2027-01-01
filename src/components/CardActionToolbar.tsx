"use client";

import React, { useState } from "react";
import { Printer, FileDown, Image as ImageIcon, Loader2 } from "lucide-react";
import { downloadCardsAsA4Pdf, downloadNodeAsPng, printCards } from "@/lib/cardExport";

interface CardActionToolbarProps {
  frontRef: React.RefObject<HTMLDivElement | null>;
  backRef: React.RefObject<HTMLDivElement | null>;
  filePrefix: string;
}

export function CardActionToolbar({
  frontRef,
  backRef,
  filePrefix,
}: CardActionToolbarProps) {
  const [busy, setBusy] = useState<string | null>(null);

  const safePrefix =
    filePrefix.replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^_+|_+$/g, "") || "SevaCraft_Card";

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
          serviceName: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          action,
          detail: safePrefix,
        }),
      }).catch(() => {});
    } catch {
      // ignore tracking errors
    }
  };

  const runAction = async (key: "print" | "pdf" | "png_front" | "png_back", fn: () => Promise<void>) => {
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
    <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
      <button
        type="button"
        disabled={!!busy}
        onClick={() =>
          runAction("print", async () => {
            if (!frontRef.current || !backRef.current) return;
            await printCards(frontRef.current, backRef.current, safePrefix);
          })
        }
        className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-60 transition cursor-pointer"
      >
        {busy === "print" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Printer className="w-3.5 h-3.5" />}
        Print CR80 Card
      </button>

      <button
        type="button"
        disabled={!!busy}
        onClick={() =>
          runAction("pdf", async () => {
            if (!frontRef.current || !backRef.current) return;
            await downloadCardsAsA4Pdf(frontRef.current, backRef.current, `${safePrefix}_A4.pdf`);
          })
        }
        className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 text-white shadow-sm disabled:opacity-60 transition cursor-pointer"
      >
        {busy === "pdf" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
        Download A4 PDF
      </button>

      <button
        type="button"
        disabled={!!busy}
        onClick={() =>
          runAction("png_front", async () => {
            if (!frontRef.current) return;
            await downloadNodeAsPng(frontRef.current, `${safePrefix}_Front.png`);
          })
        }
        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 disabled:opacity-60 transition cursor-pointer"
      >
        {busy === "png_front" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
        Front PNG
      </button>

      <button
        type="button"
        disabled={!!busy}
        onClick={() =>
          runAction("png_back", async () => {
            if (!backRef.current) return;
            await downloadNodeAsPng(backRef.current, `${safePrefix}_Back.png`);
          })
        }
        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 disabled:opacity-60 transition cursor-pointer"
      >
        {busy === "png_back" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
        Back PNG
      </button>
    </div>
  );
}
