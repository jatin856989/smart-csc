"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Vote, Upload, RotateCcw } from "lucide-react";
import { VoterCardData } from "@/lib/types";
import { QrCodeImg } from "@/components/QrCodeImg";
import { CardActionToolbar } from "@/components/CardActionToolbar";
import { PhotoCropModal } from "@/components/PhotoCropModal";
import { getCardById, saveCardRecord } from "@/lib/storage";

const DEFAULT_VOTER: VoterCardData = {
  epicNumber: "HRN2847193",
  nameEng: "SUNITA DEVI",
  nameLocal: "सुनीता देवी",
  relationType: "Husband's Name",
  relationNameEng: "RAJINDER KUMAR",
  relationNameLocal: "राजिन्दर कुमार",
  gender: "Female",
  dob: "12/03/1984",
  addressEng: "H.No 48, Village Surkhpur, Tehsil Shahbad, Dist. Kurukshetra, Haryana - 136135",
  addressLocal: "म.नं. 48, ग्राम सुर्खपुर, तहसील शाहाबाद, जिला कुरुक्षेत्र, हरियाणा - 136135",
  assemblyEng: "12 - Shahbad (SC)",
  assemblyLocal: "12 - शाहाबाद (अ.जा.)",
  partNo: "145 - Surkhpur",
  downloadDate: "31/12/2026",
  photoDataUrl: null,
};

function VoterStudioInner() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<VoterCardData>(DEFAULT_VOTER);
  const [rawPhoto, setRawPhoto] = useState<string | null>(null);
  const frontRef = useRef<HTMLDivElement | null>(null);
  const backRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const loadId = searchParams.get("load");
    if (loadId) {
      const rec = getCardById(loadId);
      if (rec && rec.category === "voter") setData(rec.data as VoterCardData);
    }
  }, [searchParams]);

  const setField = <K extends keyof VoterCardData>(k: K, v: VoterCardData[K]) =>
    setData((p) => ({ ...p, [k]: v }));

  const qrPayload = JSON.stringify({
    epic: data.epicNumber,
    name: data.nameEng,
    dob: data.dob,
    ac: data.assemblyEng,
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            <Vote className="w-3 h-3" /> MANUAL PVC STUDIO
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            Voter ID (EPIC) Card Maker
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setData(DEFAULT_VOTER)}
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
            filePrefix={`Voter_${data.epicNumber}`}
            onSaveToHistory={() =>
              saveCardRecord({
                category: "voter",
                title: data.nameEng || "Voter Card",
                subtitle: data.assemblyEng,
                identifier: data.epicNumber.toUpperCase(),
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
                background: "linear-gradient(145deg, #fff7ed 0%, #ffffff 50%, #eef2ff 100%)",
              }}
              className="rounded-[10px] border border-indigo-200 shadow-md overflow-hidden flex flex-col justify-between text-slate-900 select-none"
            >
              <div className="bg-gradient-to-r from-[#1e3a8a] to-[#312e81] text-white px-4 py-2 flex items-center justify-between">
                <div className="leading-tight">
                  <div className="text-[9.5px] font-semibold opacity-90">भारत निर्वाचन आयोग</div>
                  <div className="text-[11.5px] font-extrabold tracking-wide">
                    ELECTION COMMISSION OF INDIA
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/15">
                  e-EPIC
                </span>
              </div>

              <div className="px-4 py-2 flex items-start gap-3 flex-1">
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <div className="text-[10px] font-black tracking-wider text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                    {data.epicNumber.toUpperCase()}
                  </div>
                  <div className="w-[78px] h-[98px] border border-slate-300 bg-white overflow-hidden">
                    {data.photoDataUrl ? (
                      <img src={data.photoDataUrl} alt="Voter" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[8.5px] text-slate-400">
                        PHOTO
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1 min-w-0 text-[9.5px] leading-snug space-y-1">
                  <div>
                    <div className="text-[8px] text-slate-500">नाम / Name</div>
                    <div className="font-bold text-slate-950 truncate">{data.nameLocal}</div>
                    <div className="font-extrabold text-slate-950 truncate">{data.nameEng}</div>
                  </div>
                  <div>
                    <div className="text-[8px] text-slate-500">{data.relationType}</div>
                    <div className="font-bold text-slate-900 truncate">{data.relationNameLocal}</div>
                    <div className="font-bold text-slate-900 truncate">{data.relationNameEng}</div>
                  </div>
                  <div className="flex gap-4 pt-0.5">
                    <div>
                      <span className="text-slate-500">Gender: </span>
                      <span className="font-bold">{data.gender}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">DOB: </span>
                      <span className="font-bold">{data.dob}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-4 py-1.5 bg-indigo-50/90 border-t border-indigo-200 text-center text-[9px] font-bold text-indigo-900">
                मतदाता फोटो पहचान पत्र · ELECTOR PHOTO IDENTITY CARD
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
                background: "linear-gradient(145deg, #fff7ed 0%, #ffffff 50%, #eef2ff 100%)",
              }}
              className="rounded-[10px] border border-indigo-200 shadow-md overflow-hidden flex flex-col justify-between text-slate-900 select-none p-4"
            >
              <div className="flex items-start gap-3 flex-1">
                <div className="p-1.5 bg-white border border-slate-300 rounded shrink-0">
                  <QrCodeImg value={qrPayload} size={90} />
                  <div className="text-[8.5px] font-black text-center mt-1 text-indigo-900">
                    {data.epicNumber.toUpperCase()}
                  </div>
                </div>
                <div className="flex-1 min-w-0 text-[9px] leading-snug space-y-1.5">
                  <div>
                    <div className="font-bold text-indigo-900">पता / Address:</div>
                    <div className="text-slate-800">{data.addressLocal}</div>
                    <div className="text-slate-800 font-medium mt-0.5">{data.addressEng}</div>
                  </div>
                  <div className="pt-1 border-t border-slate-200">
                    <div>
                      <span className="font-bold">Assembly: </span>
                      {data.assemblyEng} ({data.assemblyLocal})
                    </div>
                    <div>
                      <span className="font-bold">Part No: </span>
                      {data.partNo}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-indigo-200 flex items-center justify-between text-[8.5px] font-semibold text-slate-700">
                <span>Download Date: {data.downloadDate}</span>
                <span>Helpline: 1950 · voters.eci.gov.in</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Enter Voter Details</h3>
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Upload &amp; Crop Photo
            <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">EPIC Number</label>
            <input
              value={data.epicNumber}
              onChange={(e) => setField("epicNumber", e.target.value.toUpperCase())}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs uppercase"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Name (English)</label>
            <input
              value={data.nameEng}
              onChange={(e) => setField("nameEng", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Name (Hindi / Local)</label>
            <input
              value={data.nameLocal}
              onChange={(e) => setField("nameLocal", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Relation Type</label>
            <select
              value={data.relationType}
              onChange={(e) => setField("relationType", e.target.value as VoterCardData["relationType"])}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            >
              <option value="Father's Name">Father&apos;s Name</option>
              <option value="Husband's Name">Husband&apos;s Name</option>
              <option value="Mother's Name">Mother&apos;s Name</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Relative Name (English)</label>
            <input
              value={data.relationNameEng}
              onChange={(e) => setField("relationNameEng", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Relative Name (Hindi)</label>
            <input
              value={data.relationNameLocal}
              onChange={(e) => setField("relationNameLocal", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Gender</label>
            <select
              value={data.gender}
              onChange={(e) => setField("gender", e.target.value as VoterCardData["gender"])}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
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
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Assembly Constituency</label>
            <input
              value={data.assemblyEng}
              onChange={(e) => setField("assemblyEng", e.target.value)}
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
          title="Crop Voter Photo"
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

export default function VoterCardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-400">Loading Voter Studio...</div>}>
      <VoterStudioInner />
    </Suspense>
  );
}
