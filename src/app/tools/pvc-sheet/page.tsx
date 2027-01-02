"use client";

import React, { useState } from "react";
import { Layers, Upload, Trash2, FileDown, Printer, Plus } from "lucide-react";
import { jsPDF } from "jspdf";
import { CR80_HEIGHT_MM, CR80_WIDTH_MM } from "@/lib/cardExport";
import { useServicePayment } from "@/lib/useServicePayment";

interface CardPair {
  id: string;
  label: string;
  front: string | null;
  back: string | null;
}

export default function PvcSheetPage() {
  const [pairs, setPairs] = useState<CardPair[]>([
    { id: "p1", label: "Card 1", front: null, back: null },
    { id: "p2", label: "Card 2", front: null, back: null },
  ]);
  const [cutMarks, setCutMarks] = useState(true);

  const handleImage = (pairId: string, side: "front" | "back") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPairs((prev) =>
          prev.map((p) => (p.id === pairId ? { ...p, [side]: reader.result as string } : p))
        );
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const addPair = () => {
    if (pairs.length >= 5) return;
    setPairs((prev) => [
      ...prev,
      { id: `p_${Date.now()}`, label: `Card ${prev.length + 1}`, front: null, back: null },
    ]);
  };

  const removePair = (id: string) => {
    setPairs((prev) => prev.filter((p) => p.id !== id));
  };

  const filledPairs = pairs.filter((p) => p.front || p.back);
  const fp = JSON.stringify(filledPairs.map((p) => [p.front?.length || 0, p.back?.length || 0]));
  const payment = useServicePayment("pvc-sheet", fp);

  const exportA4Pdf = async () => {
    if (!filledPairs.length) {
      alert("Please upload at least one card image first.");
      return;
    }
    if (payment.isLocked) {
      const ok = await payment.startPayment(`PVC_Sheet_${filledPairs.length}`);
      if (!ok) return;
    }
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const gapX = 10;
    const gapY = 4;
    const startX = (210 - (CR80_WIDTH_MM * 2 + gapX)) / 2;
    const startY = 8;

    filledPairs.forEach((pair, idx) => {
      const y = startY + idx * (CR80_HEIGHT_MM + gapY);
      if (pair.front) {
        pdf.addImage(pair.front, "PNG", startX, y, CR80_WIDTH_MM, CR80_HEIGHT_MM, undefined, "FAST");
      }
      if (pair.back) {
        pdf.addImage(
          pair.back,
          "PNG",
          startX + CR80_WIDTH_MM + gapX,
          y,
          CR80_WIDTH_MM,
          CR80_HEIGHT_MM,
          undefined,
          "FAST"
        );
      }
      if (cutMarks) {
        pdf.setDrawColor(190, 195, 205);
        pdf.setLineWidth(0.2);
        if (pair.front) pdf.rect(startX, y, CR80_WIDTH_MM, CR80_HEIGHT_MM);
        if (pair.back) pdf.rect(startX + CR80_WIDTH_MM + gapX, y, CR80_WIDTH_MM, CR80_HEIGHT_MM);
      }
    });

    pdf.save(`SevaCraft_PVC_Sheet_${filledPairs.length}_Cards.pdf`);
  };

  const printSheet = async () => {
    if (!filledPairs.length) {
      alert("Please upload at least one card image first.");
      return;
    }
    if (payment.isLocked) {
      const ok = await payment.startPayment(`PVC_Sheet_${filledPairs.length}`);
      if (!ok) return;
    }
    const win = window.open("", "_blank", "width=950,height=800");
    if (!win) return;
    const rowsHtml = filledPairs
      .map(
        (p) => `
      <div class="row">
        <div class="slot">${p.front ? `<img src="${p.front}" />` : ""}</div>
        <div class="slot">${p.back ? `<img src="${p.back}" />` : ""}</div>
      </div>`
      )
      .join("");
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>PVC Multi-Card A4 Sheet</title>
          <style>
            @page { size: A4 portrait; margin: 8mm; }
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { display: flex; flex-direction: column; align-items: center; gap: 4mm; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .row { display: flex; gap: 10mm; }
            .slot { width: ${CR80_WIDTH_MM}mm; height: ${CR80_HEIGHT_MM}mm; ${cutMarks ? "border: 0.25mm solid #cbd5e1;" : ""} overflow: hidden; }
            .slot img { width: 100%; height: 100%; object-fit: fill; display: block; }
          </style>
        </head>
        <body>${rowsHtml}<script>window.onload=function(){setTimeout(function(){window.print();},250);}</script></body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
            <Layers className="w-3 h-3" /> PRINT UTILITY
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            PVC Multi-Card A4 Sheet Printer
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Fit up to 5 front &amp; back CR80 PVC cards (85.6 × 54 mm) on a single A4 page without wasting paper.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer">
            <input
              type="checkbox"
              checked={cutMarks}
              onChange={(e) => setCutMarks(e.target.checked)}
              className="accent-violet-600"
            />
            Cut Borders
          </label>
          <button
            type="button"
            onClick={printSheet}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print A4 Sheet
          </button>
          <button
            type="button"
            onClick={exportA4Pdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" /> Download A4 PDF
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {pairs.map((pair, idx) => (
          <div
            key={pair.id}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Row #{idx + 1} — Front &amp; Back Pair
              </div>
              {pairs.length > 1 && (
                <button
                  type="button"
                  onClick={() => removePair(pair.id)}
                  className="inline-flex items-center gap-1 text-xs text-rose-500 hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove Row
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(["front", "back"] as const).map((side) => (
                <div
                  key={side}
                  className="rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-3 flex flex-col items-center justify-center gap-2 bg-slate-50/70 dark:bg-slate-950/60"
                >
                  {pair[side] ? (
                    <div className="relative w-full max-w-[340px] aspect-[85.6/54] rounded-lg overflow-hidden border border-slate-300 bg-white">
                      <img src={pair[side]!} alt={`${side} card`} className="w-full h-full object-fill" />
                      <button
                        type="button"
                        onClick={() =>
                          setPairs((prev) =>
                            prev.map((p) => (p.id === pair.id ? { ...p, [side]: null } : p))
                          )
                        }
                        className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-slate-900/75 text-white hover:bg-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="w-full max-w-[340px] aspect-[85.6/54] flex flex-col items-center justify-center gap-1.5 text-slate-400 hover:text-violet-600 cursor-pointer transition">
                      <Upload className="w-5 h-5" />
                      <span className="text-xs font-semibold capitalize">Upload {side} Side PNG/JPG</span>
                      <span className="text-[10px]">Auto-scaled to 85.6 × 54 mm</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImage(pair.id, side)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {pairs.length < 5 && (
          <button
            type="button"
            onClick={addPair}
            className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-violet-400 hover:text-violet-600 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Another Card Row ({pairs.length}/5 on A4)
          </button>
        )}
      </div>
    </div>
  );
}
