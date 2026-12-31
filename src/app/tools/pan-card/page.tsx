"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CreditCard, Upload, RotateCcw, PenTool } from "lucide-react";
import { PanCardData } from "@/lib/types";
import { QrCodeImg } from "@/components/QrCodeImg";
import { CardActionToolbar } from "@/components/CardActionToolbar";
import { PhotoCropModal } from "@/components/PhotoCropModal";
import { getCardById, saveCardRecord } from "@/lib/storage";

const DEFAULT_PAN: PanCardData = {
  cardType: "NSDL",
  panNumber: "ABCDE1234F",
  name: "VINIT KUMAR BANSAL",
  fatherName: "SURENDER KUMAR BANSAL",
  dob: "14/05/1992",
  photoDataUrl: null,
  signatureDataUrl: null,
};

function PanStudioInner() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<PanCardData>(DEFAULT_PAN);
  const [cropTarget, setCropTarget] = useState<{ src: string; field: "photoDataUrl" | "signatureDataUrl" } | null>(null);
  const frontRef = useRef<HTMLDivElement | null>(null);
  const backRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const loadId = searchParams.get("load");
    if (loadId) {
      const rec = getCardById(loadId);
      if (rec && rec.category === "pan") setData(rec.data as PanCardData);
    }
  }, [searchParams]);

  const setField = <K extends keyof PanCardData>(k: K, v: PanCardData[K]) =>
    setData((p) => ({ ...p, [k]: v }));

  const handleUpload = (field: "photoDataUrl" | "signatureDataUrl") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" && setCropTarget({ src: reader.result, field });
    reader.readAsDataURL(f);
    e.target.value = "";
  };

  const qrPayload = JSON.stringify({
    pan: data.panNumber.toUpperCase(),
    name: data.name.toUpperCase(),
    fatherName: data.fatherName.toUpperCase(),
    dob: data.dob,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
            <CreditCard className="w-3 h-3" /> MANUAL PVC STUDIO
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            PAN Card Maker (NSDL / UTIITSL)
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setData(DEFAULT_PAN)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Sample
        </button>
      </div>

      {/* Live Preview */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            Live Preview (CR80 · 85.6 × 54 mm)
          </div>
          <CardActionToolbar
            frontRef={frontRef}
            backRef={backRef}
            filePrefix={`PAN_${data.panNumber}`}
            onSaveToHistory={() =>
              saveCardRecord({
                category: "pan",
                title: data.name || "PAN Card",
                subtitle: `${data.cardType} · DOB ${data.dob}`,
                identifier: data.panNumber.toUpperCase(),
                data,
              })
            }
          />
        </div>

        <div className="flex flex-col xl:flex-row items-center justify-center gap-5 overflow-x-auto py-1">
          {/* FRONT */}
          <div className="shrink-0">
            <div className="text-[11px] font-semibold text-slate-500 mb-1.5 text-center">Front Side</div>
            <div
              ref={frontRef}
              style={{
                width: 428,
                height: 270,
                background:
                  "linear-gradient(135deg, #d7ecfb 0%, #eef7fd 45%, #c5e2f7 100%)",
              }}
              className="rounded-[10px] border border-sky-300 shadow-md overflow-hidden flex flex-col justify-between text-slate-900 select-none p-3.5"
            >
              {/* Header */}
              <div className="flex items-start justify-between border-b border-sky-400/50 pb-1.5">
                <div className="leading-tight">
                  <div className="text-[10px] font-bold text-slate-800">आयकर विभाग</div>
                  <div className="text-[11.5px] font-extrabold text-[#0c4a6e] tracking-tight">
                    INCOME TAX DEPARTMENT
                  </div>
                </div>
                <div className="text-right leading-tight">
                  <div className="text-[10px] font-bold text-slate-800">भारत सरकार</div>
                  <div className="text-[11.5px] font-extrabold text-[#0c4a6e] tracking-tight">
                    GOVT. OF INDIA
                  </div>
                </div>
              </div>

              {/* Middle Row: Photo + PAN Number + QR */}
              <div className="flex items-center justify-between gap-3 py-1">
                <div className="w-[70px] h-[84px] border border-sky-400 bg-white overflow-hidden shrink-0">
                  {data.photoDataUrl ? (
                    <img src={data.photoDataUrl} alt="Photo" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[8.5px] text-slate-400 font-semibold">
                      PHOTO
                    </div>
                  )}
                </div>

                <div className="text-center flex-1">
                  <div className="text-[8.5px] font-bold text-[#0369a1]">
                    स्थायी लेखा संख्या कार्ड / Permanent Account Number
                  </div>
                  <div className="text-[18px] font-black tracking-[0.14em] text-slate-950 mt-1">
                    {(data.panNumber || "ABCDE1234F").toUpperCase()}
                  </div>
                </div>

                <div className="p-1 bg-white border border-sky-300 rounded shrink-0">
                  <QrCodeImg value={qrPayload} size={74} />
                </div>
              </div>

              {/* Bottom Details + Signature */}
              <div className="flex items-end justify-between gap-3 pt-1">
                <div className="space-y-1 min-w-0 flex-1 leading-tight">
                  <div>
                    <div className="text-[7.5px] font-bold text-[#0369a1]">नाम / Name</div>
                    <div className="text-[11px] font-extrabold text-slate-950 truncate">
                      {(data.name || "—").toUpperCase()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[7.5px] font-bold text-[#0369a1]">पिता का नाम / Father&apos;s Name</div>
                    <div className="text-[10.5px] font-bold text-slate-900 truncate">
                      {(data.fatherName || "—").toUpperCase()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[7.5px] font-bold text-[#0369a1]">जन्म की तारीख / Date of Birth</div>
                    <div className="text-[10.5px] font-bold text-slate-900">{data.dob || "—"}</div>
                  </div>
                </div>

                <div className="text-center shrink-0">
                  <div className="w-[105px] h-[30px] border border-dashed border-sky-400/70 bg-white/80 rounded flex items-center justify-center overflow-hidden">
                    {data.signatureDataUrl ? (
                      <img src={data.signatureDataUrl} alt="Sign" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-[8px] text-slate-400 italic">Signature</span>
                    )}
                  </div>
                  <div className="text-[7.5px] font-semibold text-slate-700 mt-0.5">हस्ताक्षर / Signature</div>
                </div>
              </div>
            </div>
          </div>

          {/* BACK */}
          <div className="shrink-0">
            <div className="text-[11px] font-semibold text-slate-500 mb-1.5 text-center">Back Side</div>
            <div
              ref={backRef}
              style={{
                width: 428,
                height: 270,
                background:
                  "linear-gradient(135deg, #d7ecfb 0%, #eef7fd 45%, #c5e2f7 100%)",
              }}
              className="rounded-[10px] border border-sky-300 shadow-md overflow-hidden flex flex-col justify-between text-slate-900 select-none"
            >
              <div className="h-9 bg-slate-900 w-full mt-4" />
              <div className="px-5 py-3 text-[9px] leading-relaxed text-slate-800 space-y-2 flex-1">
                <p className="font-semibold">
                  इस कार्ड के खोने / पाने पर कृपया सूचित करें / लौटाएं:
                </p>
                <p>
                  In case this card is lost / found, kindly inform / return to:
                </p>
                <p className="font-bold text-[#0c4a6e]">
                  Income Tax PAN Services Unit, {data.cardType === "NSDL" ? "Protean eGov Technologies Ltd." : "UTIITSL"}
                </p>
              </div>
              <div className="px-5 py-2.5 border-t border-sky-300/70 flex items-center justify-between text-[8.5px] font-semibold text-slate-700">
                <span>Issuer: {data.cardType}</span>
                <span>www.incometax.gov.in</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Enter PAN Details</h3>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Upload Photo
              <input type="file" accept="image/*" onChange={handleUpload("photoDataUrl")} className="hidden" />
            </label>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 text-xs font-semibold cursor-pointer">
              <PenTool className="w-3.5 h-3.5" /> Upload Signature
              <input type="file" accept="image/*" onChange={handleUpload("signatureDataUrl")} className="hidden" />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Issuer Type</label>
            <select
              value={data.cardType}
              onChange={(e) => setField("cardType", e.target.value as PanCardData["cardType"])}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            >
              <option value="NSDL">NSDL (Protean)</option>
              <option value="UTIITSL">UTIITSL</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">PAN Number (10 Chars)</label>
            <input
              maxLength={10}
              value={data.panNumber}
              onChange={(e) => setField("panNumber", e.target.value.toUpperCase())}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs uppercase"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Date of Birth</label>
            <input
              value={data.dob}
              onChange={(e) => setField("dob", e.target.value)}
              placeholder="DD/MM/YYYY"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Holder Name</label>
            <input
              value={data.name}
              onChange={(e) => setField("name", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Father&apos;s Name</label>
            <input
              value={data.fatherName}
              onChange={(e) => setField("fatherName", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
        </div>
      </div>

      {cropTarget && (
        <PhotoCropModal
          imageSrc={cropTarget.src}
          aspect={cropTarget.field === "signatureDataUrl" ? 3.2 : 0.78}
          title={cropTarget.field === "signatureDataUrl" ? "Crop Signature" : "Crop PAN Photo"}
          onCancel={() => setCropTarget(null)}
          onApply={(cropped) => {
            setField(cropTarget.field, cropped);
            setCropTarget(null);
          }}
        />
      )}
    </div>
  );
}

export default function PanCardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-400">Loading PAN Studio...</div>}>
      <PanStudioInner />
    </Suspense>
  );
}
