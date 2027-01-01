"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Briefcase, Upload, RotateCcw } from "lucide-react";
import { EshramCardData } from "@/lib/types";
import { QrCodeImg } from "@/components/QrCodeImg";
import { CardActionToolbar } from "@/components/CardActionToolbar";
import { CardPairGrid, ResponsiveCardFrame } from "@/components/ResponsiveCardFrame";
import { PhotoCropModal } from "@/components/PhotoCropModal";
import { getCardById, saveCardRecord } from "@/lib/storage";

const DEFAULT_ESHRAM: EshramCardData = {
  uanNumber: "1014 8293 5510",
  name: "MANOJ KUMAR",
  fatherName: "SATPAL SINGH",
  dob: "22/11/1990",
  gender: "Male",
  bloodGroup: "B+",
  occupation: "Agriculture & Farming Worker",
  currentAddress: "Village Madanpur, Tehsil Shahbad, Dist. Kurukshetra, Haryana - 136135",
  emergencyContact: "9812033445",
  photoDataUrl: null,
};

function EshramStudioInner() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<EshramCardData>(DEFAULT_ESHRAM);
  const [rawPhoto, setRawPhoto] = useState<string | null>(null);
  const frontRef = useRef<HTMLDivElement | null>(null);
  const backRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const loadId = searchParams.get("load");
    if (loadId) {
      const rec = getCardById(loadId);
      if (rec && rec.category === "eshram") setData(rec.data as EshramCardData);
    }
  }, [searchParams]);

  const setField = <K extends keyof EshramCardData>(k: K, v: EshramCardData[K]) =>
    setData((p) => ({ ...p, [k]: v }));

  const qrPayload = JSON.stringify({
    uan: data.uanNumber,
    name: data.name,
    dob: data.dob,
    occupation: data.occupation,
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
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            <Briefcase className="w-3 h-3" /> MANUAL PVC STUDIO
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            e-Shram (UAN) Card Maker
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setData(DEFAULT_ESHRAM)}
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
            filePrefix={`eShram_${data.name}`}
            onSaveToHistory={() =>
              saveCardRecord({
                category: "eshram",
                title: data.name || "e-Shram Card",
                subtitle: data.occupation,
                identifier: data.uanNumber,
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
            className="rounded-[10px] border border-amber-300 bg-white shadow-md overflow-hidden flex flex-col justify-between text-slate-900 select-none"
          >
              <div className="bg-gradient-to-r from-[#ea580c] via-[#f59e0b] to-[#16a34a] px-4 py-2 text-white flex items-center justify-between">
                <div className="leading-tight">
                  <div className="text-[9px] font-bold">श्रम एवं रोजगार मंत्रालय, भारत सरकार</div>
                  <div className="text-[10.5px] font-extrabold">
                    Ministry of Labour &amp; Employment
                  </div>
                </div>
                <div className="text-sm font-black tracking-tight bg-white/20 px-2 py-0.5 rounded">
                  e-SHRAM
                </div>
              </div>

              <div className="flex-1 px-4 py-2.5 flex items-start gap-3">
                <div className="w-[78px] h-[98px] border border-amber-300 bg-slate-50 overflow-hidden shrink-0">
                  {data.photoDataUrl ? (
                    <img src={data.photoDataUrl} alt="Worker" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[8.5px] text-slate-400">
                      PHOTO
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 text-[10px] leading-snug space-y-1">
                  <div className="font-extrabold text-[12px] text-slate-950 truncate">{data.name}</div>
                  <div>
                    <span className="text-slate-500">Father&apos;s Name: </span>
                    <span className="font-bold">{data.fatherName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">DOB: </span>
                    <span className="font-bold">{data.dob}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Gender: </span>
                    <span className="font-bold">{data.gender}</span>
                  </div>
                </div>

                <div className="p-1 bg-white border border-slate-200 rounded shrink-0 self-center">
                  <QrCodeImg value={qrPayload} size={74} />
                </div>
              </div>

              <div>
                <div className="text-center pb-1.5">
                  <span className="text-[10px] font-bold text-slate-600">UAN: </span>
                  <span className="text-[15px] font-black tracking-[0.14em] text-slate-950">
                    {data.uanNumber}
                  </span>
                </div>
                <div className="bg-[#0f172a] text-amber-300 py-1 text-center text-[9px] font-bold">
                  Universal Account Number (e-Shram Card)
                </div>
              </div>
          </ResponsiveCardFrame>

          {/* BACK */}
          <ResponsiveCardFrame
            label="Back Side (85.6 × 54 mm)"
            cardRef={backRef}
            className="rounded-[10px] border border-amber-300 bg-white shadow-md overflow-hidden flex flex-col justify-between text-slate-900 select-none"
          >
              <div className="bg-amber-50 px-4 py-2 border-b border-amber-200 flex items-center justify-between text-[10px] font-bold text-amber-900">
                <span>e-SHRAM WORKER PROFILE</span>
                <span>Blood Group: {data.bloodGroup}</span>
              </div>

              <div className="flex-1 px-4 py-3 text-[10px] space-y-2 leading-snug">
                <div>
                  <span className="font-bold text-slate-600">Primary Occupation: </span>
                  <span className="font-bold text-slate-950">{data.occupation}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-600">Current Address: </span>
                  <span className="text-slate-900">{data.currentAddress}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-600">Emergency Contact: </span>
                  <span className="font-bold text-slate-950">{data.emergencyContact}</span>
                </div>
              </div>

              <div className="bg-[#0f172a] text-white px-4 py-1.5 flex items-center justify-between text-[8.5px] font-semibold">
                <span>Helpline: 14434</span>
                <span>eshram.gov.in</span>
              </div>
          </ResponsiveCardFrame>
        </CardPairGrid>
      </div>

      {/* Form */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Enter e-Shram Details</h3>
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Upload &amp; Crop Photo
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">UAN Number (12 Digits)</label>
            <input
              value={data.uanNumber}
              onChange={(e) => setField("uanNumber", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Full Name</label>
            <input
              value={data.name}
              onChange={(e) => setField("name", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Father&apos;s Name</label>
            <input
              value={data.fatherName}
              onChange={(e) => setField("fatherName", e.target.value)}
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
              onChange={(e) => setField("gender", e.target.value as EshramCardData["gender"])}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Blood Group</label>
            <select
              value={data.bloodGroup}
              onChange={(e) => setField("bloodGroup", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            >
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Primary Occupation</label>
            <input
              value={data.occupation}
              onChange={(e) => setField("occupation", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Emergency Contact</label>
            <input
              value={data.emergencyContact}
              onChange={(e) => setField("emergencyContact", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Current Address</label>
            <textarea
              rows={2}
              value={data.currentAddress}
              onChange={(e) => setField("currentAddress", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
        </div>
      </div>

      {rawPhoto && (
        <PhotoCropModal
          imageSrc={rawPhoto}
          aspect={0.78}
          title="Crop e-Shram Photo"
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

export default function EshramCardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-400">Loading e-Shram Studio...</div>}>
      <EshramStudioInner />
    </Suspense>
  );
}
