"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { IdCard, Upload, RotateCcw } from "lucide-react";
import { AadhaarCardData } from "@/lib/types";
import { QrCodeImg } from "@/components/QrCodeImg";
import { CardActionToolbar } from "@/components/CardActionToolbar";
import { CardPairGrid, ResponsiveCardFrame } from "@/components/ResponsiveCardFrame";
import { PhotoCropModal } from "@/components/PhotoCropModal";
import { getCardById, saveCardRecord } from "@/lib/storage";

const DEFAULT_AADHAAR: AadhaarCardData = {
  aadhaarNumber: "5482 9104 3376",
  maskAadhaar: false,
  nameEng: "Rajesh Kumar Sharma",
  nameLocal: "राजेश कुमार शर्मा",
  dob: "15/08/1988",
  gender: "Male",
  relationPrefix: "S/O",
  fatherNameEng: "Ramesh Kumar Sharma",
  fatherNameLocal: "रमेश कुमार शर्मा",
  addressEng: "House No 142, Sector 7, Kurukshetra, Haryana - 136118",
  addressLocal: "मकान नं 142, सेक्टर 7, कुरुक्षेत्र, हरियाणा - 136118",
  vid: "9142 8830 1924 7761",
  issueDate: "12/04/2024",
  photoDataUrl: null,
};

function formatUid(raw: string, mask: boolean) {
  const digits = raw.replace(/\D/g, "");
  if (mask && digits.length >= 12) return `XXXX XXXX ${digits.slice(8, 12)}`;
  if (digits.length === 12) return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8, 12)}`;
  return raw || "XXXX XXXX XXXX";
}

function AadhaarStudioInner() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<AadhaarCardData>(DEFAULT_AADHAAR);
  const [rawPhoto, setRawPhoto] = useState<string | null>(null);
  const frontRef = useRef<HTMLDivElement | null>(null);
  const backRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const loadId = searchParams.get("load");
    if (loadId) {
      const rec = getCardById(loadId);
      if (rec && rec.category === "aadhaar") setData(rec.data as AadhaarCardData);
    }
  }, [searchParams]);

  const setField = <K extends keyof AadhaarCardData>(k: K, v: AadhaarCardData[K]) =>
    setData((p) => ({ ...p, [k]: v }));

  const uidDisplay = formatUid(data.aadhaarNumber, data.maskAadhaar);
  const qrPayload = JSON.stringify({
    uid: uidDisplay,
    name: data.nameEng,
    dob: data.dob,
    gender: data.gender,
    address: data.addressEng,
  });

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" && setRawPhoto(reader.result);
    reader.readAsDataURL(f);
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      <input
        ref={photoInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/*"
        onChange={handlePhoto}
        className="sr-only"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300">
            <IdCard className="w-3 h-3" /> MANUAL PVC STUDIO
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            Aadhaar PVC Card Maker
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setData(DEFAULT_AADHAAR)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Sample
        </button>
      </div>

      {/* Live Preview */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            Live Preview (CR80 · 85.6 × 54 mm)
          </div>
          <CardActionToolbar
            frontRef={frontRef}
            backRef={backRef}
            filePrefix={`Aadhaar_${data.nameEng}`}
            onSaveToHistory={() =>
              saveCardRecord({
                category: "aadhaar",
                title: data.nameEng || "Aadhaar Card",
                subtitle: `${data.gender} · DOB ${data.dob}`,
                identifier: uidDisplay,
                data,
              })
            }
          />
        </div>

        <CardPairGrid>
          {/* FRONT */}
          <ResponsiveCardFrame
            label="Front Side (85.6 × 54 mm)"
            cardRef={frontRef}
            className="rounded-[10px] border border-slate-300 bg-white shadow-md overflow-hidden flex flex-col justify-between text-slate-900 select-none"
          >
              {/* Tricolor Header */}
              <div>
                <div className="px-4 pt-2 pb-1 flex items-center justify-between">
                  <div className="w-7 h-7 rounded-full border border-slate-300 flex items-center justify-center text-[9px] font-black text-slate-700">
                    🇮🇳
                  </div>
                  <div className="text-center leading-tight">
                    <div className="text-[10px] font-bold text-slate-900">भारत सरकार</div>
                    <div className="text-[12px] font-extrabold text-slate-900 tracking-wide">
                      Government of India
                    </div>
                  </div>
                  <div className="text-[10px] font-extrabold text-[#dc2626] tracking-tight">आधार</div>
                </div>
                <div className="h-[3px] flex">
                  <div className="flex-1 bg-[#f97316]" />
                  <div className="flex-1 bg-white" />
                  <div className="flex-1 bg-[#16a34a]" />
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 px-4 py-2.5 flex items-start gap-3">
                <div className="w-[82px] h-[102px] border border-slate-300 bg-slate-100 overflow-hidden shrink-0">
                  {data.photoDataUrl ? (
                    <img src={data.photoDataUrl} alt="Photo" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[9px] text-slate-400 font-semibold">
                      PHOTO
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 text-[10.5px] leading-snug space-y-0.5">
                  <div className="font-bold text-slate-900 truncate">{data.nameLocal || "—"}</div>
                  <div className="font-bold text-slate-900 truncate">{data.nameEng || "—"}</div>
                  <div className="text-[9.5px] text-slate-700 pt-1">
                    <span className="font-semibold">जन्म तिथि / DOB: </span>
                    <span className="font-bold text-slate-900">{data.dob || "—"}</span>
                  </div>
                  <div className="text-[9.5px] text-slate-700">
                    <span className="font-semibold">लिंग / Gender: </span>
                    <span className="font-bold text-slate-900">{data.gender}</span>
                  </div>
                  <div className="text-[8.5px] text-slate-500 pt-1">
                    Issue Date: {data.issueDate || "—"}
                  </div>
                </div>

                <div className="self-center p-1 bg-white border border-slate-200 rounded shrink-0">
                  <QrCodeImg value={qrPayload} size={74} />
                </div>
              </div>

              {/* Bottom Number & Red Strip */}
              <div>
                <div className="text-center pb-1">
                  <div className="text-[17px] font-extrabold tracking-[0.14em] text-slate-950">
                    {uidDisplay}
                  </div>
                  {data.vid && (
                    <div className="text-[8.5px] text-slate-500 font-medium">VID: {data.vid}</div>
                  )}
                </div>
                <div className="h-[2.5px] bg-[#dc2626]" />
                <div className="py-1 text-center text-[10px] font-bold text-slate-800">
                  मेरा <span className="text-[#dc2626]">आधार</span>, मेरी पहचान
                </div>
              </div>
          </ResponsiveCardFrame>

          {/* BACK */}
          <ResponsiveCardFrame
            label="Back Side (85.6 × 54 mm)"
            cardRef={backRef}
            className="rounded-[10px] border border-slate-300 bg-white shadow-md overflow-hidden flex flex-col justify-between text-slate-900 select-none"
          >
              <div>
                <div className="px-4 pt-2 pb-1 flex items-center justify-between">
                  <div className="text-[9.5px] font-bold text-slate-700">
                    भारतीय विशिष्ट पहचान प्राधिकरण
                  </div>
                  <div className="text-[9.5px] font-bold text-slate-700">
                    Unique Identification Authority
                  </div>
                </div>
                <div className="h-[3px] flex">
                  <div className="flex-1 bg-[#f97316]" />
                  <div className="flex-1 bg-white" />
                  <div className="flex-1 bg-[#16a34a]" />
                </div>
              </div>

              <div className="flex-1 px-4 py-2.5 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0 space-y-2 text-[9.5px] leading-snug">
                  <div>
                    <div className="font-bold text-slate-900">पता:</div>
                    <div className="text-slate-800">
                      {data.relationPrefix}: {data.fatherNameLocal}, {data.addressLocal}
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">Address:</div>
                    <div className="text-slate-800">
                      {data.relationPrefix}: {data.fatherNameEng}, {data.addressEng}
                    </div>
                  </div>
                </div>
                <div className="p-1.5 bg-white border border-slate-200 rounded shrink-0">
                  <QrCodeImg value={qrPayload} size={96} />
                </div>
              </div>

              <div>
                <div className="text-center pb-1 text-[14px] font-extrabold tracking-[0.14em] text-slate-950">
                  {uidDisplay}
                </div>
                <div className="h-[2.5px] bg-[#dc2626]" />
                <div className="px-4 py-1 flex items-center justify-between text-[8.5px] font-semibold text-slate-700">
                  <span>☎ 1947</span>
                  <span>✉ help@uidai.gov.in</span>
                  <span>🌐 www.uidai.gov.in</span>
                </div>
              </div>
          </ResponsiveCardFrame>
        </CardPairGrid>
      </div>

      {/* Form */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Enter Card Details</h3>
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Upload &amp; Crop Photo
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Aadhaar Number</label>
            <input
              value={data.aadhaarNumber}
              onChange={(e) => setField("aadhaarNumber", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Full Name (English)</label>
            <input
              value={data.nameEng}
              onChange={(e) => setField("nameEng", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Full Name (Hindi / Local)</label>
            <input
              value={data.nameLocal}
              onChange={(e) => setField("nameLocal", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Date of Birth</label>
            <input
              value={data.dob}
              onChange={(e) => setField("dob", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Gender</label>
            <select
              value={data.gender}
              onChange={(e) => setField("gender", e.target.value as AadhaarCardData["gender"])}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Transgender">Transgender</option>
            </select>
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={data.maskAadhaar}
                onChange={(e) => setField("maskAadhaar", e.target.checked)}
                className="accent-orange-600 w-4 h-4"
              />
              Masked Aadhaar (XXXX XXXX 3376)
            </label>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Relation</label>
            <select
              value={data.relationPrefix}
              onChange={(e) => setField("relationPrefix", e.target.value as AadhaarCardData["relationPrefix"])}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            >
              <option value="S/O">S/O</option>
              <option value="W/O">W/O</option>
              <option value="D/O">D/O</option>
              <option value="C/O">C/O</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Father / Husband (English)</label>
            <input
              value={data.fatherNameEng}
              onChange={(e) => setField("fatherNameEng", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Father / Husband (Hindi)</label>
            <input
              value={data.fatherNameLocal}
              onChange={(e) => setField("fatherNameLocal", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Address (English)</label>
              <textarea
                rows={2}
                value={data.addressEng}
                onChange={(e) => setField("addressEng", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Address (Hindi / Local)</label>
              <textarea
                rows={2}
                value={data.addressLocal}
                onChange={(e) => setField("addressLocal", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {rawPhoto && (
        <PhotoCropModal
          imageSrc={rawPhoto}
          aspect={0.78}
          title="Crop Aadhaar Photo"
          onCancel={() => setRawPhoto(null)}
          onApply={(cropped) => {
            setField("photoDataUrl", cropped);
            setRawPhoto(null);
          }}
        />
      )}
    </div>
  );
}

export default function AadhaarCardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-400">Loading Aadhaar Studio...</div>}>
      <AadhaarStudioInner />
    </Suspense>
  );
}
