"use client";

import React, { useState } from "react";
import { Printer, FileDown, Image as ImageIcon, BookmarkCheck, Loader2, Check } from "lucide-react";
import { downloadCardsAsA4Pdf, downloadNodeAsPng, printCards } from "@/lib/cardExport";

interface CardActionToolbarProps {
  frontRef: React.RefObject<HTMLDivElement | null>;
  backRef: React.RefObject<HTMLDivElement | null>;
  filePrefix: string;
  onSaveToHistory?: () => void;
}

export function CardActionToolbar({
  frontRef,
  backRef,
  filePrefix,
  onSaveToHistory,
}: CardActionToolbarProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);

  const safePrefix = filePrefix.replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^_+|_+$/g, "") || "SevaCraft_Card";

  const runAction = async (key: string, fn: () => Promise<void>) => {
    try {
      setBusy(key);
      await fn();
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
          runAction("front", async () => {
            if (!frontRef.current) return;
            await downloadNodeAsPng(frontRef.current, `${safePrefix}_Front.png`);
          })
        }
        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 disabled:opacity-60 transition cursor-pointer"
      >
        {busy === "front" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
        Front PNG
      </button>

      <button
        type="button"
        disabled={!!busy}
        onClick={() =>
          runAction("back", async () => {
            if (!backRef.current) return;
            await downloadNodeAsPng(backRef.current, `${safePrefix}_Back.png`);
          })
        }
        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 disabled:opacity-60 transition cursor-pointer"
      >
        {busy === "back" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
        Back PNG
      </button>

      {onSaveToHistory && (
        <button
          type="button"
          onClick={() => {
            onSaveToHistory();
            setSavedFlash(true);
            setTimeout(() => setSavedFlash(false), 1800);
          }}
          className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition cursor-pointer"
        >
          {savedFlash ? <Check className="w-3.5 h-3.5" /> : <BookmarkCheck className="w-3.5 h-3.5" />}
          {savedFlash ? "Saved!" : "Save to History"}
        </button>
      )}
    </div>
  );
}
