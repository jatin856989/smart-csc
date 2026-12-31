"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CreditCard, Upload, RotateCcw, PenTool, Camera, Trash2, Check, X } from "lucide-react";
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

function SignatureDrawModal({
  onCancel,
  onApply,
}: {
  onCancel: () => void;
  onApply: (dataUrl: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawing.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleUp = () => {
    drawing.current = false;
  };

  const clearPad = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Draw Signature
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="rounded-xl border-2 border-dashed border-sky-400 bg-white overflow-hidden">
            <canvas
              ref={canvasRef}
              width={480}
              height={150}
              onPointerDown={handleDown}
              onPointerMove={handleMove}
              onPointerUp={handleUp}
              className="w-full h-[140px] block cursor-crosshair touch-none"
            />
          </div>
          <p className="text-[11px] text-slate-500 text-center">
            Sign inside the box above with your mouse or touchscreen
          </p>
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={clearPad}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Clear Pad
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (!canvasRef.current) return;
                onApply(canvasRef.current.toDataURL("image/png"));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" /> Apply Signature
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PanStudioInner() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<PanCardData>(DEFAULT_PAN);
  const [cropTarget, setCropTarget] = useState<{
    src: string;
    field: "photoDataUrl" | "signatureDataUrl";
  } | null>(null);
  const [drawSignOpen, setDrawSignOpen] = useState(false);

  const frontRef = useRef<HTMLDivElement | null>(null);
  const backRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const signInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const loadId = searchParams.get("load");
    if (loadId) {
      const rec = getCardById(loadId);
      if (rec && rec.category === "pan") setData(rec.data as PanCardData);
    }
  }, [searchParams]);

  const setField = <K extends keyof PanCardData>(k: K, v: PanCardData[K]) =>
    setData((p) => ({ ...p, [k]: v }));

  const handleUpload =
    (field: "photoDataUrl" | "signatureDataUrl") => (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setCropTarget({ src: reader.result, field });
        }
      };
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
      {/* Hidden File Inputs (triggered reliably via refs) */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/*"
        onChange={handleUpload("photoDataUrl")}
        className="sr-only"
      />
      <input
        ref={signInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/*"
        onChange={handleUpload("signatureDataUrl")}
        className="sr-only"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
            <CreditCard className="w-3 h-3" /> MANUAL PVC STUDIO
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            PAN Card Maker (NSDL / UTIITSL)
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Upload Photo
          </button>
          <button
            type="button"
            onClick={() => signInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <PenTool className="w-3.5 h-3.5" /> Upload Sign
          </button>
          <button
            type="button"
            onClick={() => setData(DEFAULT_PAN)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Sample
          </button>
        </div>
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
                <div
                  onClick={() => photoInputRef.current?.click()}
                  title="Click to upload photo"
                  className="w-[70px] h-[84px] border border-sky-400 bg-white overflow-hidden shrink-0 cursor-pointer"
                >
                  {data.photoDataUrl ? (
                    <img src={data.photoDataUrl} alt="Photo" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-[8px] text-slate-400 font-semibold text-center px-1">
                      <span>PHOTO</span>
                      <span className="text-[7px] text-sky-600 mt-0.5">+ Upload</span>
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
                  <div
                    onClick={() => signInputRef.current?.click()}
                    title="Click to upload signature"
                    className="w-[110px] h-[32px] border border-dashed border-sky-400/70 bg-white/90 rounded flex items-center justify-center overflow-hidden cursor-pointer px-1"
                  >
                    {data.signatureDataUrl ? (
                      <img
                        src={data.signatureDataUrl}
                        alt="Sign"
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <span className="text-[8px] text-sky-600 italic">+ Upload Sign</span>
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
                  Income Tax PAN Services Unit,{" "}
                  {data.cardType === "NSDL" ? "Protean eGov Technologies Ltd." : "UTIITSL"}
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

      {/* Form + Dedicated Photo & Signature Upload Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">1. Enter PAN Details</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                PAN Number (10 Chars)
              </label>
              <input
                maxLength={10}
                value={data.panNumber}
                onChange={(e) => setField("panNumber", e.target.value.toUpperCase())}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs uppercase"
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
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Date of Birth</label>
              <input
                value={data.dob}
                onChange={(e) => setField("dob", e.target.value)}
                placeholder="DD/MM/YYYY"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Father&apos;s Name
              </label>
              <input
                value={data.fatherName}
                onChange={(e) => setField("fatherName", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Dedicated Photo & Signature Upload Card */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Camera className="w-4 h-4 text-sky-600" />
            2. Photo &amp; Signature
          </h3>

          {/* Photo Section */}
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800">
            <div className="w-16 h-20 rounded-lg border border-slate-300 dark:border-slate-700 bg-white overflow-hidden shrink-0 flex items-center justify-center">
              {data.photoDataUrl ? (
                <img src={data.photoDataUrl} alt="Photo" className="w-full h-full object-cover" />
              ) : (
                <span className="text-[10px] text-slate-400">No Photo</span>
              )}
            </div>
            <div className="flex-1 space-y-2">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Cardholder Photo
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-semibold cursor-pointer"
                >
                  <Upload className="w-3 h-3" /> Upload &amp; Crop
                </button>
                {data.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setField("photoDataUrl", null)}
                    className="p-1.5 rounded-lg text-rose-500 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 cursor-pointer"
                    title="Remove Photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Signature Section */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 space-y-2.5">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Cardholder Signature
            </div>
            <div className="w-full h-14 rounded-lg border border-slate-300 dark:border-slate-700 bg-white overflow-hidden flex items-center justify-center px-2">
              {data.signatureDataUrl ? (
                <img
                  src={data.signatureDataUrl}
                  alt="Signature"
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <span className="text-[11px] text-slate-400 italic">No signature uploaded</span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => signInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold cursor-pointer"
              >
                <Upload className="w-3 h-3" /> Upload Image
              </button>
              <button
                type="button"
                onClick={() => setDrawSignOpen(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-indigo-300 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold cursor-pointer"
              >
                <PenTool className="w-3 h-3" /> Draw Sign
              </button>
              {data.signatureDataUrl && (
                <button
                  type="button"
                  onClick={() => setField("signatureDataUrl", null)}
                  className="p-1.5 rounded-lg text-rose-500 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 cursor-pointer"
                  title="Remove Signature"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {cropTarget && (
        <PhotoCropModal
          imageSrc={cropTarget.src}
          aspect={cropTarget.field === "signatureDataUrl" ? 3.2 : 0.78}
          fitMode={cropTarget.field === "signatureDataUrl" ? "contain" : "cover"}
          title={cropTarget.field === "signatureDataUrl" ? "Crop & Adjust Signature" : "Crop PAN Photo"}
          onCancel={() => setCropTarget(null)}
          onApply={(cropped) => {
            setField(cropTarget.field, cropped);
            setCropTarget(null);
          }}
        />
      )}

      {drawSignOpen && (
        <SignatureDrawModal
          onCancel={() => setDrawSignOpen(false)}
          onApply={(sigDataUrl) => {
            setField("signatureDataUrl", sigDataUrl);
            setDrawSignOpen(false);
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
