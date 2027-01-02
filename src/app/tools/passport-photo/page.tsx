"use client";

import React, { useState } from "react";
import { Camera, Upload, Printer, FileDown } from "lucide-react";
import { jsPDF } from "jspdf";
import { PhotoCropModal } from "@/components/PhotoCropModal";
import { useServicePayment } from "@/lib/useServicePayment";

type SheetType = "4x6" | "a4";

export default function PassportPhotoPage() {
  const [photo, setPhoto] = useState<string | null>(null);
  const [rawPhoto, setRawPhoto] = useState<string | null>(null);
  const [sheet, setSheet] = useState<SheetType>("a4");
  const [copies, setCopies] = useState<number>(12);
  const [showBorder, setShowBorder] = useState(true);
  const payment = useServicePayment("passport-photo", JSON.stringify([photo?.length || 0, sheet, copies]));

  const photoW = 35; // mm (standard Indian passport size)
  const photoH = 45; // mm

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" && setRawPhoto(reader.result);
    reader.readAsDataURL(f);
    e.target.value = "";
  };

  const downloadPdf = async () => {
    if (!photo) return;
    if (payment.isLocked) {
      const ok = await payment.startPayment(`Passport_${copies}x`);
      if (!ok) return;
    }
    const is4x6 = sheet === "4x6";
    const pageW = is4x6 ? 152.4 : 210;
    const pageH = is4x6 ? 101.6 : 297;
    const cols = is4x6 ? 4 : 5;
    const gap = 3;
    const startX = (pageW - (cols * photoW + (cols - 1) * gap)) / 2;
    const startY = 8;

    const pdf = new jsPDF({
      orientation: is4x6 ? "landscape" : "portrait",
      unit: "mm",
      format: is4x6 ? [152.4, 101.6] : "a4",
    });

    for (let i = 0; i < copies; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (photoW + gap);
      const y = startY + row * (photoH + gap);
      if (y + photoH > pageH - 4) break;
      pdf.addImage(photo, "JPEG", x, y, photoW, photoH, undefined, "FAST");
      if (showBorder) {
        pdf.setDrawColor(148, 163, 184);
        pdf.setLineWidth(0.25);
        pdf.rect(x, y, photoW, photoH);
      }
    }

    pdf.save(`Passport_Photos_${copies}x_${sheet.toUpperCase()}.pdf`);
  };

  const printSheet = async () => {
    if (!photo) return;
    if (payment.isLocked) {
      const ok = await payment.startPayment(`Passport_${copies}x`);
      if (!ok) return;
    }
    const is4x6 = sheet === "4x6";
    const cols = is4x6 ? 4 : 5;
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    const imgs = Array.from({ length: copies })
      .map(() => `<img class="p" src="${photo}" />`)
      .join("");
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Passport Photo Sheet</title>
          <style>
            @page { size: ${is4x6 ? "152.4mm 101.6mm" : "A4 portrait"}; margin: 6mm; }
            body { margin: 0; display: grid; grid-template-columns: repeat(${cols}, ${photoW}mm); gap: 3mm; justify-content: center; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .p { width: ${photoW}mm; height: ${photoH}mm; object-fit: cover; ${showBorder ? "border: 0.3mm solid #94a3b8;" : ""} }
          </style>
        </head>
        <body>${imgs}<script>window.onload=function(){setTimeout(function(){window.print();},250);}</script></body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
            <Camera className="w-3 h-3" /> PHOTO STUDIO
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            Passport Photo Sheet Maker (35 × 45 mm)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer shadow-sm">
            <Upload className="w-3.5 h-3.5" /> Upload &amp; Crop Photo
            <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </label>
          <button
            type="button"
            disabled={!photo}
            onClick={printSheet}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Sheet
          </button>
          <button
            type="button"
            disabled={!photo}
            onClick={downloadPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" /> Download PDF
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 flex flex-wrap items-center gap-4">
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Paper Size</label>
          <div className="flex gap-1.5">
            {(["a4", "4x6"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSheet(s);
                  if (s === "4x6" && copies > 8) setCopies(8);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  sheet === s
                    ? "bg-rose-600 text-white border-rose-600"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                {s === "a4" ? "A4 Sheet" : "4 × 6 Photo Paper"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Number of Photos</label>
          <div className="flex flex-wrap gap-1.5">
            {(sheet === "4x6" ? [4, 6, 8] : [6, 10, 12, 15, 20, 25, 30]).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCopies(n)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  copies === n
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                {n} Photos
              </button>
            ))}
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium mt-4 cursor-pointer">
          <input
            type="checkbox"
            checked={showBorder}
            onChange={(e) => setShowBorder(e.target.checked)}
            className="accent-rose-600"
          />
          Print Cut Border
        </label>
      </div>

      {/* Sheet Preview */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 flex justify-center">
        {!photo ? (
          <div className="py-12 sm:py-16 text-center space-y-2">
            <Camera className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs text-slate-500">
              Upload a photo above to auto-crop to 35×45 mm and preview your ready-to-print sheet.
            </p>
          </div>
        ) : (
          <div
            className="w-full max-w-[520px] bg-white border border-slate-300 shadow-md p-2.5 sm:p-4 grid gap-1.5 sm:gap-2"
            style={{
              gridTemplateColumns: `repeat(${sheet === "4x6" ? 4 : 5}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: copies }).map((_, idx) => (
              <div
                key={idx}
                className={`aspect-[35/45] overflow-hidden bg-slate-100 ${
                  showBorder ? "border border-slate-400" : ""
                }`}
              >
                <img src={photo} alt="Passport" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>

      {rawPhoto && (
        <PhotoCropModal
          imageSrc={rawPhoto}
          aspect={35 / 45}
          title="Crop to Passport Size (35 × 45 mm)"
          onCancel={() => setRawPhoto(null)}
          onApply={(cropped) => {
            setPhoto(cropped);
            setRawPhoto(null);
          }}
        />
      )}
    </div>
  );
}
