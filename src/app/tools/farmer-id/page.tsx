"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Sprout,
  Upload,
  FileText,
  Plus,
  Trash2,
  RotateCcw,
  Camera,
  CheckCircle2,
  Sparkles,
  Loader2,
} from "lucide-react";
import { FarmerCardData, FarmerTemplateId, LandRecord } from "@/lib/types";
import { FarmerCardPreview } from "@/components/cards/FarmerCardPreview";
import { CardActionToolbar } from "@/components/CardActionToolbar";
import { PhotoCropModal } from "@/components/PhotoCropModal";
import { getCardById, saveCardRecord } from "@/lib/storage";
import { parseFarmerPdfSlip } from "@/lib/pdfFarmerParser";

const SAMPLE_AGRISTACK: FarmerCardData = {
  template: "agristack",
  farmerId: "1409 5645 929",
  nameEng: "Rajinder Kumar",
  nameHin: "राजिन्दर कुमार",
  relationType: "S/O",
  relativeName: "Mukhtayar Ram",
  dob: "08/06/1980",
  gender: "Male",
  caste: "OBC",
  areaType: "Rural",
  mobile: "9812045678",
  aadhaar: "6884 6395 5472",
  maskAadhaar: false,
  address: "S/o, Mukhtayar Ram, Surkhpur, Madanpur (250), Shahbad, Kurukshetra Haryana - 136135",
  stateName: "Haryana",
  approvalDate: "16/12/2026",
  downloadDate: "31/12/2026",
  photoDataUrl: null,
  landRecords: [
    { id: "r1", village: "Surkhpur (268)", khata: "1", khasra: "0", area: "0.02184", state: "Haryana", district: "Kurukshetra", subDist: "Shahbad" },
    { id: "r2", village: "Surkhpur (268)", khata: "1", khasra: "0", area: "0.027665", state: "Haryana", district: "Kurukshetra", subDist: "Shahbad" },
    { id: "r3", village: "Surkhpur (268)", khata: "1", khasra: "0", area: "0.040772", state: "Haryana", district: "Kurukshetra", subDist: "Shahbad" },
    { id: "r4", village: "Surkhpur (268)", khata: "1", khasra: "0", area: "0.055335", state: "Haryana", district: "Kurukshetra", subDist: "Shahbad" },
  ],
};

const SAMPLE_MERAKISAN: FarmerCardData = {
  template: "merakisan",
  farmerId: "64681925722",
  nameEng: "Champa Devi",
  nameHin: "चम्पा देवी",
  relationType: "S/O",
  relativeName: "Madan Prasad",
  dob: "01/07/1972",
  gender: "Female",
  caste: "OBC",
  areaType: "Rural",
  mobile: "8670140375",
  aadhaar: "XXXX 6718 XXXX",
  maskAadhaar: true,
  address: "Vill - Tilaiya Bankey Bazar Gaya 824217",
  stateName: "BIHAR",
  approvalDate: "24/01/2025",
  downloadDate: "31/12/2026",
  photoDataUrl: null,
  landRecords: [
    { id: "m1", state: "BIHAR", district: "GAYA", subDist: "Bankey Bazar", village: "Tilaiya", khata: "519", khasra: "296", area: "0.038" },
    { id: "m2", state: "BIHAR", district: "GAYA", subDist: "Bankey Bazar", village: "Tilaiya", khata: "435", khasra: "320", area: "0.06" },
  ],
};

const INDIAN_STATES = [
  "Haryana", "Uttar Pradesh", "Bihar", "Madhya Pradesh", "Rajasthan", "Punjab",
  "Maharashtra", "Gujarat", "Karnataka", "Tamil Nadu", "Andhra Pradesh", "Telangana",
  "Odisha", "Jharkhand", "Chhattisgarh", "West Bengal", "Assam", "Uttarakhand",
  "Himachal Pradesh", "Kerala", "Jammu & Kashmir", "Delhi",
];

function FarmerIdStudioInner() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<FarmerCardData>(SAMPLE_AGRISTACK);
  const [rawPhotoForCrop, setRawPhotoForCrop] = useState<string | null>(null);
  const [pdfStatus, setPdfStatus] = useState<{ text: string; warnMissingId?: boolean } | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  const frontRef = useRef<HTMLDivElement | null>(null);
  const backRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const farmerIdInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const loadId = searchParams.get("load");
    if (loadId) {
      const rec = getCardById(loadId);
      if (rec && rec.category === "farmer") {
        setData(rec.data as FarmerCardData);
      }
    }
  }, [searchParams]);

  const updateField = <K extends keyof FarmerCardData>(key: K, value: FarmerCardData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const handleTemplateSwitch = (tpl: FarmerTemplateId) => {
    setData((prev) => ({ ...prev, template: tpl }));
  };

  const handlePhotoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRawPhotoForCrop(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfLoading(true);
    setPdfStatus(null);
    try {
      const parsed = await parseFarmerPdfSlip(file);
      if (parsed.fieldsExtracted === 0) {
        setPdfStatus({
          text: "Could not detect text fields (this PDF may be a scanned image). Please fill manually.",
        });
      } else {
        setData((prev) => ({
          ...prev,
          ...parsed.data,
          // If the slip didn't contain a Farmer ID, clear sample ID so user enters the real one
          farmerId: parsed.missingFarmerId ? "" : (parsed.data.farmerId ?? prev.farmerId),
          photoDataUrl: parsed.data.photoDataUrl ?? prev.photoDataUrl,
          landRecords: parsed.data.landRecords?.length ? parsed.data.landRecords : prev.landRecords,
        }));
        const parts = [`Extracted ${parsed.fieldsExtracted} fields`];
        if (parsed.landCount > 0) parts.push(`${parsed.landCount} land record(s)`);
        if (parsed.extractedPhoto) parts.push("farmer photo");
        const suffix = parsed.missingFarmerId
          ? " — Farmer ID was not in the slip, please enter Farmer ID manually below."
          : parsed.extractedPhoto
            ? " — Ready to preview & download!"
            : " — Upload farmer photo if needed, then download!";
        setPdfStatus({
          text: `${parts.join(" + ")} from "${file.name}"${suffix}`,
          warnMissingId: parsed.missingFarmerId,
        });
        if (parsed.missingFarmerId) {
          setTimeout(() => farmerIdInputRef.current?.focus(), 150);
        }
      }
    } catch (err) {
      console.error(err);
      setPdfStatus({
        text: "Failed to read PDF file. Make sure it is a valid, unencrypted Farmer Registration / AgriStack PDF.",
      });
    } finally {
      setPdfLoading(false);
      e.target.value = "";
    }
  };

  const addLandRow = () => {
    const next: LandRecord = {
      id: `land_${Date.now()}`,
      state: data.stateName || "",
      district: "",
      subDist: "",
      village: "",
      khata: "",
      khasra: "",
      area: "",
    };
    updateField("landRecords", [...data.landRecords, next]);
  };

  const updateLandRow = (id: string, key: keyof LandRecord, value: string) => {
    updateField(
      "landRecords",
      data.landRecords.map((row) => (row.id === id ? { ...row, [key]: value } : row))
    );
  };

  const removeLandRow = (id: string) => {
    updateField(
      "landRecords",
      data.landRecords.filter((row) => row.id !== id)
    );
  };

  const handleSave = () => {
    saveCardRecord({
      category: "farmer",
      title: data.nameEng || "Untitled Farmer",
      subtitle: `${data.stateName} · ${data.template === "agristack" ? "AgriStack" : "Mera Kisan"}`,
      identifier: data.farmerId || "No ID",
      data,
    });
  };

  return (
    <div className="space-y-6">
      {/* Reliable hidden file inputs triggered via refs */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/*"
        onChange={handlePhotoFile}
        className="sr-only"
      />
      <input
        ref={pdfInputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handlePdfUpload}
        className="sr-only"
      />

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <Sprout className="w-3 h-3" /> FLAGSHIP STUDIO
            </span>
            <span className="text-xs text-slate-400">100% Free · Client-Side CR80 PVC</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            Farmer ID Card Studio (AgriStack &amp; Mera Kisan)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => pdfInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" /> Upload PDF Slip
          </button>
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-sm cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Upload Photo
          </button>
          <button
            type="button"
            onClick={() => setData(SAMPLE_AGRISTACK)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Haryana Sample
          </button>
          <button
            type="button"
            onClick={() => setData(SAMPLE_MERAKISAN)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Bihar Sample
          </button>
          <button
            type="button"
            onClick={() =>
              setData({
                ...SAMPLE_AGRISTACK,
                template: data.template,
                farmerId: "",
                nameEng: "",
                nameHin: "",
                relativeName: "",
                dob: "",
                mobile: "",
                aadhaar: "",
                address: "",
                photoDataUrl: null,
                landRecords: [],
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium text-rose-600 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear Form
          </button>
        </div>
      </div>

      {/* Template Switcher + PDF Slip Upload */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Template 1 */}
        <button
          type="button"
          onClick={() => handleTemplateSwitch("agristack")}
          className={`text-left rounded-2xl p-4 border-2 transition cursor-pointer ${
            data.template === "agristack"
              ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-sm"
              : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              AgriStack State Registry
            </span>
            {data.template === "agristack" && (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Official AgriStack layout with Ashoka Emblem, State Seal, Approval/Download dates &amp; Khata/Khasra table.
          </p>
        </button>

        {/* Template 2 */}
        <button
          type="button"
          onClick={() => handleTemplateSwitch("merakisan")}
          className={`text-left rounded-2xl p-4 border-2 transition cursor-pointer ${
            data.template === "merakisan"
              ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-sm"
              : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              Mera Kisan Card (Agri Card)
            </span>
            {data.template === "merakisan" && (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Clean bilingual Hindi/English green card with S/O relation, mobile, masked Aadhaar &amp; 7-column land table.
          </p>
        </button>

        {/* PDF Slip Auto-Extract */}
        <button
          type="button"
          onClick={() => pdfInputRef.current?.click()}
          className="text-left flex flex-col justify-center rounded-2xl p-4 border-2 border-dashed border-emerald-400/70 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              {pdfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Auto-Fill from Farmer PDF Slip
              </div>
              <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 truncate">
                Supports Farmer Registration Form &amp; AgriStack PDF (auto-extracts photo + land)
              </p>
            </div>
          </div>
        </button>
      </div>

      {pdfStatus && (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs font-medium border ${
            pdfStatus.warnMissingId
              ? "bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200"
              : "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
          }`}
        >
          {pdfStatus.text}
        </div>
      )}

      {/* LIVE PREVIEW PANEL (Sticky/Top for instant visual feedback) */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Live Card Preview (CR80 Standard)
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Updates instantly as you type · Exports at 300+ DPI
            </p>
          </div>
          <CardActionToolbar
            frontRef={frontRef}
            backRef={backRef}
            filePrefix={`Farmer_ID_${data.nameEng || data.farmerId}`}
            onSaveToHistory={handleSave}
          />
        </div>

        <FarmerCardPreview
          data={data}
          frontRef={frontRef}
          backRef={backRef}
          onPhotoClick={() => photoInputRef.current?.click()}
        />
      </div>

      {/* FORM INPUTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Personal & Card Info */}
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            1. Farmer Personal Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Farmer ID *
              </label>
              <input
                ref={farmerIdInputRef}
                value={data.farmerId}
                onChange={(e) => updateField("farmerId", e.target.value)}
                placeholder="1409 5645 929"
                className={`w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500 ${
                  pdfStatus?.warnMissingId && !data.farmerId
                    ? "border-amber-500 ring-2 ring-amber-400/40"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Farmer Name (English) *
              </label>
              <input
                value={data.nameEng}
                onChange={(e) => updateField("nameEng", e.target.value)}
                placeholder="Rajinder Kumar"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Farmer Name (Hindi / नाम)
              </label>
              <input
                value={data.nameHin}
                onChange={(e) => updateField("nameHin", e.target.value)}
                placeholder="राजिन्दर कुमार"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Date of Birth *
              </label>
              <input
                value={data.dob}
                onChange={(e) => updateField("dob", e.target.value)}
                placeholder="DD/MM/YYYY"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Gender
              </label>
              <select
                value={data.gender}
                onChange={(e) => updateField("gender", e.target.value as FarmerCardData["gender"])}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                State Registry
              </label>
              <select
                value={data.stateName}
                onChange={(e) => updateField("stateName", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
                {!INDIAN_STATES.includes(data.stateName) && data.stateName && (
                  <option value={data.stateName}>{data.stateName}</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Aadhaar Number
              </label>
              <input
                value={data.aadhaar}
                onChange={(e) => updateField("aadhaar", e.target.value)}
                placeholder="6884 6395 5472"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Mobile Number
              </label>
              <input
                value={data.mobile}
                onChange={(e) => updateField("mobile", e.target.value)}
                placeholder="9812045678"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-end pb-1.5">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.maskAadhaar}
                  onChange={(e) => updateField("maskAadhaar", e.target.checked)}
                  className="rounded accent-emerald-600 w-4 h-4"
                />
                Mask Aadhaar (XXXX 6718 XXXX)
              </label>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Relation Type
              </label>
              <select
                value={data.relationType}
                onChange={(e) =>
                  updateField("relationType", e.target.value as FarmerCardData["relationType"])
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              >
                <option value="S/O">S/O (Son of)</option>
                <option value="W/O">W/O (Wife of)</option>
                <option value="D/O">D/O (Daughter of)</option>
                <option value="C/O">C/O (Care of)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Father / Husband Name
              </label>
              <input
                value={data.relativeName}
                onChange={(e) => updateField("relativeName", e.target.value)}
                placeholder="Mukhtayar Ram"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Caste / Category
              </label>
              <select
                value={data.caste}
                onChange={(e) => updateField("caste", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              >
                <option value="General">General</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="EWS">EWS</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Area Type
              </label>
              <select
                value={data.areaType}
                onChange={(e) => updateField("areaType", e.target.value as "Rural" | "Urban")}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              >
                <option value="Rural">Rural</option>
                <option value="Urban">Urban</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Approval Date
              </label>
              <input
                value={data.approvalDate}
                onChange={(e) => updateField("approvalDate", e.target.value)}
                placeholder="16/12/2026"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Download Date
              </label>
              <input
                value={data.downloadDate}
                onChange={(e) => updateField("downloadDate", e.target.value)}
                placeholder="31/12/2026"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Full Address (Printed on Back Side) *
            </label>
            <textarea
              rows={2}
              value={data.address}
              onChange={(e) => updateField("address", e.target.value)}
              placeholder="S/o, Mukhtayar Ram, Surkhpur, Shahbad, Kurukshetra, Haryana - 136135"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Photo Upload & Crop Card */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-600" />
              2. Farmer Photo
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Upload any portrait photo and crop/rotate it to fit the card frame cleanly.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 py-2">
            <div className="w-32 h-40 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 overflow-hidden flex items-center justify-center">
              {data.photoDataUrl ? (
                <img
                  src={data.photoDataUrl}
                  alt="Farmer preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs text-slate-400 text-center px-3">No photo uploaded</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shadow-sm transition"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload &amp; Crop Photo
              </button>
              {data.photoDataUrl && (
                <button
                  type="button"
                  onClick={() => updateField("photoDataUrl", null)}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-rose-600 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 p-3 text-[11px] text-slate-500 dark:text-slate-400">
            Tip: Best results with a bright, front-facing passport photo (JPG or PNG).
          </div>
        </div>
      </div>

      {/* LAND RECORDS TABLE */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              3. Land Details Table (Back Side)
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Add one or more land parcels. AgriStack template auto-summarizes rows beyond 4 as (+N more records).
            </p>
          </div>
          <button
            type="button"
            onClick={addLandRow}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Land Row
          </button>
        </div>

        {/* Mobile stacked cards (no horizontal scroll on phones) */}
        <div className="md:hidden space-y-3">
          {data.landRecords.map((row, idx) => (
            <div
              key={row.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Land Parcel #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeLandRow(row.id)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["state", "State"],
                    ["district", "District"],
                    ["subDist", "Sub Dist"],
                    ["village", "Village"],
                    ["khata", "Khata / S.No"],
                    ["khasra", "Khasra / S/S"],
                    ["area", "Area"],
                  ] as const
                ).map(([col, label]) => (
                  <div key={col} className={col === "area" ? "col-span-2" : ""}>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                      {label}
                    </label>
                    <input
                      value={row[col]}
                      onChange={(e) => updateLandRow(row.id, col, e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
          {data.landRecords.length === 0 && (
            <div className="py-6 text-center text-xs text-slate-400">
              No land rows yet. Click &ldquo;Add Land Row&rdquo; above.
            </div>
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="text-left text-[11px] font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th className="py-2 pr-2">State</th>
                <th className="py-2 pr-2">District</th>
                <th className="py-2 pr-2">Sub Dist</th>
                <th className="py-2 pr-2">Village</th>
                <th className="py-2 pr-2">Khata / S.No</th>
                <th className="py-2 pr-2">Khasra / S/S</th>
                <th className="py-2 pr-2">Area</th>
                <th className="py-2 w-10 text-center">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.landRecords.map((row) => (
                <tr key={row.id}>
                  {(["state", "district", "subDist", "village", "khata", "khasra", "area"] as const).map(
                    (col) => (
                      <td key={col} className="py-2 pr-2">
                        <input
                          value={row[col]}
                          onChange={(e) => updateLandRow(row.id, col, e.target.value)}
                          className="w-full min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:border-emerald-500"
                        />
                      </td>
                    )
                  )}
                  <td className="py-2 text-center">
                    <button
                      type="button"
                      onClick={() => removeLandRow(row.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      title="Delete Row"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {data.landRecords.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-xs text-slate-400">
                    No land rows yet. Click &ldquo;Add Land Row&rdquo; above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Download & Print Bar */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-900/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Ready to Download or Print?
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Export exact CR80 (85.6 × 54 mm) Front &amp; Back PDF, PNG images, or print directly.
          </p>
        </div>
        <CardActionToolbar
          frontRef={frontRef}
          backRef={backRef}
          filePrefix={`Farmer_ID_${data.nameEng || data.farmerId}`}
          onSaveToHistory={handleSave}
        />
      </div>

      {rawPhotoForCrop && (
        <PhotoCropModal
          imageSrc={rawPhotoForCrop}
          aspect={0.78}
          title="Crop Farmer Photo"
          onCancel={() => setRawPhotoForCrop(null)}
          onApply={(cropped) => {
            updateField("photoDataUrl", cropped);
            setRawPhotoForCrop(null);
          }}
        />
      )}
    </div>
  );
}

export default function FarmerIdPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-400">Loading Farmer ID Studio...</div>}>
      <FarmerIdStudioInner />
    </Suspense>
  );
}
