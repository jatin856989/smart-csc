"use client";

import React from "react";
import { FarmerCardData } from "@/lib/types";
import { QrCodeImg } from "@/components/QrCodeImg";

interface FarmerCardPreviewProps {
  data: FarmerCardData;
  frontRef: React.RefObject<HTMLDivElement | null>;
  backRef: React.RefObject<HTMLDivElement | null>;
}

function formatAadhaarDisplay(raw: string, mask: boolean): string {
  const digits = raw.replace(/[^0-9X]/gi, "");
  if (!digits) return "XXXX XXXX XXXX";
  if (mask && digits.length >= 12) {
    return `XXXX ${digits.slice(4, 8)} XXXX`;
  }
  const clean = raw.replace(/\s+/g, "");
  if (clean.length === 12) {
    return `${clean.slice(0, 4)} ${clean.slice(4, 8)} ${clean.slice(8, 12)}`;
  }
  return raw;
}

function AgriStackLogo() {
  return (
    <div className="flex items-center gap-0.5 select-none">
      <span className="text-[15px] font-bold tracking-tight text-[#14532d]">Agri</span>
      <svg width="15" height="18" viewBox="0 0 20 24" fill="none" className="-mx-0.5">
        <path d="M10 22V8" stroke="#15803d" strokeWidth="2" strokeLinecap="round" />
        <path d="M10 14C6 13 4 9.5 4 6C7.5 6 10 8.5 10 12" fill="#22c55e" />
        <path d="M10 11C13.5 10 16 6.5 16 3C12.5 3 10 5.5 10 9" fill="#eab308" />
        <circle cx="10" cy="4" r="1.5" fill="#15803d" />
      </svg>
      <span className="text-[15px] font-bold tracking-tight text-[#ca8a04]">tack</span>
    </div>
  );
}

function NationalEmblemSvg() {
  return (
    <svg width="26" height="34" viewBox="0 0 40 52" fill="none" className="shrink-0">
      <g fill="#475569">
        <ellipse cx="20" cy="11" rx="7" ry="6" />
        <circle cx="12" cy="15" r="4.2" />
        <circle cx="28" cy="15" r="4.2" />
        <rect x="13" y="19" width="14" height="10" rx="3" />
        <rect x="9" y="30" width="22" height="4" rx="1.5" />
        <circle cx="20" cy="37" r="3.2" fill="none" stroke="#475569" strokeWidth="1.5" />
        <path d="M11 42H29L27 46H13L11 42Z" />
      </g>
      <text x="20" y="51" textAnchor="middle" fontSize="4.8" fill="#334155" fontWeight="700">
        सत्यमेव जयते
      </text>
    </svg>
  );
}

function StateSealSvg({ stateName }: { stateName: string }) {
  const label = (stateName || "INDIA").toUpperCase().slice(0, 12);
  return (
    <svg width="34" height="34" viewBox="0 0 48 48" fill="none" className="shrink-0">
      <circle cx="24" cy="24" r="21" fill="#fef2f2" stroke="#b91c1c" strokeWidth="2" />
      <circle cx="24" cy="24" r="16" fill="none" stroke="#dc2626" strokeWidth="1" strokeDasharray="2 1.5" />
      <path d="M24 11L27 19H21L24 11Z" fill="#b91c1c" />
      <path d="M15 27C18 22 30 22 33 27" stroke="#15803d" strokeWidth="2" strokeLinecap="round" />
      <text x="24" y="36" textAnchor="middle" fontSize="5" fill="#991b1b" fontWeight="700">
        {label}
      </text>
    </svg>
  );
}

function PhotoPlaceholder() {
  return (
    <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center text-slate-400">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" className="opacity-50">
        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
      </svg>
      <span className="text-[8px] mt-0.5 font-medium">PHOTO</span>
    </div>
  );
}

export function FarmerCardPreview({ data, frontRef, backRef }: FarmerCardPreviewProps) {
  const aadhaarDisplay = formatAadhaarDisplay(data.aadhaar, data.maskAadhaar);
  const qrPayload = JSON.stringify({
    farmerId: data.farmerId,
    name: data.nameEng,
    dob: data.dob,
    gender: data.gender,
    state: data.stateName,
    aadhaar: aadhaarDisplay,
  });

  // Template 1: Official AgriStack State Registry (matches Agri_Farmer_Card_1798695655062.pdf)
  if (data.template === "agristack") {
    const visibleLand = data.landRecords.slice(0, 4);
    const extraCount = Math.max(0, data.landRecords.length - 4);

    return (
      <div className="flex flex-col xl:flex-row items-center justify-center gap-5 overflow-x-auto py-1">
        {/* FRONT CARD (CR80: 428px x 270px = 85.6mm x 54mm * 5) */}
        <div className="shrink-0">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-center">
            Front Side (85.6 × 54 mm)
          </div>
          <div
            ref={frontRef}
            style={{
              width: 428,
              height: 270,
              background:
                "linear-gradient(180deg, #f7f8f0 0%, #ffffff 28%, #f8faf3 78%, #dfe8cf 100%)",
            }}
            className="relative rounded-[10px] border border-slate-300 shadow-md overflow-hidden flex flex-col justify-between text-slate-900 select-none"
          >
            {/* Header */}
            <div className="px-3.5 pt-2 pb-1.5 flex items-center justify-between border-b border-[#84a973]/60">
              <AgriStackLogo />
              <div className="text-center leading-tight">
                <div className="text-[10px] font-bold text-[#c2410c]">भारत सरकार</div>
                <div className="text-[15px] font-extrabold text-[#166534] tracking-tight">
                  Government of India
                </div>
              </div>
              <NationalEmblemSvg />
            </div>

            {/* Body */}
            <div className="relative flex-1 px-2.5 pt-2 pb-1 flex items-start gap-2.5">
              {/* Vertical Approval Date */}
              <div className="w-3.5 h-[142px] flex items-center justify-center shrink-0">
                <span
                  className="text-[8.5px] font-bold text-slate-800 whitespace-nowrap"
                  style={{ transform: "rotate(-90deg)" }}
                >
                  Approval Date: {data.approvalDate || "—"}
                </span>
              </div>

              {/* Photo */}
              <div className="w-[82px] h-[104px] border border-slate-400 bg-white overflow-hidden shrink-0 shadow-xs">
                {data.photoDataUrl ? (
                  <img
                    src={data.photoDataUrl}
                    alt="Farmer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <PhotoPlaceholder />
                )}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0 text-[10.5px] leading-[1.45] font-serif">
                <div className="grid grid-cols-[54px_1fr] gap-x-1">
                  <span className="font-bold text-slate-800">नाम</span>
                  <span className="font-bold text-slate-950 truncate">
                    {data.nameHin || data.nameEng || "—"}
                  </span>

                  <span className="font-bold text-slate-800">Name</span>
                  <span className="font-bold text-slate-950 truncate">{data.nameEng || "—"}</span>

                  <span className="font-bold text-slate-800">Gender</span>
                  <span className="font-bold text-slate-950">{data.gender}</span>

                  <span className="font-bold text-slate-800">DOB</span>
                  <span className="font-bold text-slate-950">{data.dob || "—"}</span>

                  <span className="font-bold text-slate-800">Caste</span>
                  <span className="font-bold text-slate-950">{data.caste || "—"}</span>

                  <span className="font-bold text-slate-800">Area</span>
                  <span className="font-bold text-slate-950">{data.areaType}</span>

                  <span className="font-bold text-slate-800">Aadhaar</span>
                  <span className="font-bold text-slate-950 tracking-wide">{aadhaarDisplay}</span>
                </div>
              </div>

              {/* QR Code */}
              <div className="self-end mb-1 p-1 bg-white border border-slate-400 rounded-[3px] shrink-0">
                <QrCodeImg value={qrPayload} size={66} />
              </div>
            </div>

            {/* Farmer ID Strip + State Footer */}
            <div>
              <div className="text-center pb-1">
                <span className="text-[13.5px] font-extrabold text-[#166534] tracking-wide font-serif">
                  Farmer ID : {data.farmerId || "0000 0000 000"}
                </span>
              </div>
              <div className="h-[2.5px] bg-gradient-to-r from-[#d97706] via-[#f59e0b] to-[#d97706]" />
              <div className="py-1.5 text-center bg-[#dde7cc]/80">
                <span className="text-[12.5px] font-extrabold text-slate-900 font-serif tracking-wide">
                  {(data.stateName || "India").trim()} Farmer Registry
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* BACK CARD */}
        <div className="shrink-0">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-center">
            Back Side (85.6 × 54 mm)
          </div>
          <div
            ref={backRef}
            style={{
              width: 428,
              height: 270,
              background:
                "linear-gradient(180deg, #f7f8f0 0%, #ffffff 26%, #f8faf3 78%, #dfe8cf 100%)",
            }}
            className="relative rounded-[10px] border border-slate-300 shadow-md overflow-hidden flex flex-col justify-between text-slate-900 select-none"
          >
            {/* Header */}
            <div className="px-3 pt-2 pb-1.5 flex items-center justify-between border-b border-[#84a973]/60">
              <AgriStackLogo />
              <div className="text-center leading-tight px-1">
                <div className="text-[9.5px] font-bold text-[#c2410c]">
                  कृषि एवं किसान कल्याण मंत्रालय
                </div>
                <div className="text-[12.5px] font-extrabold text-[#166534] tracking-tight">
                  Ministry of Agri &amp; Farmers Welfare
                </div>
              </div>
              <StateSealSvg stateName={data.stateName} />
            </div>

            {/* Body */}
            <div className="flex-1 px-2.5 pt-1.5 pb-1 flex gap-2 min-h-0">
              {/* Vertical Download Date */}
              <div className="w-3.5 h-[145px] flex items-center justify-center shrink-0">
                <span
                  className="text-[8px] font-bold text-slate-800 whitespace-nowrap"
                  style={{ transform: "rotate(-90deg)" }}
                >
                  Download Date : {data.downloadDate || "—"}
                </span>
              </div>

              <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                {/* Address */}
                <div className="text-[9.5px] leading-snug">
                  <div className="font-bold text-slate-800">Address:</div>
                  <div className="font-bold text-slate-950 line-clamp-2">
                    {data.address || "—"}
                  </div>
                </div>

                {/* Land Records Table */}
                <div className="flex-1">
                  <table className="w-full border-collapse text-[8.5px] text-center">
                    <thead>
                      <tr className="bg-[#f3eedc] text-slate-900 font-bold">
                        <th className="border border-slate-500 px-1 py-0.5">Village</th>
                        <th className="border border-slate-500 px-1 py-0.5">Khata</th>
                        <th className="border border-slate-500 px-1 py-0.5">Khasra</th>
                        <th className="border border-slate-500 px-1 py-0.5">Area</th>
                        <th className="border border-slate-500 px-1 py-0.5">State</th>
                        <th className="border border-slate-500 px-1 py-0.5">Sub Dist</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white/90 font-semibold text-slate-900">
                      {visibleLand.length > 0 ? (
                        visibleLand.map((row) => (
                          <tr key={row.id}>
                            <td className="border border-slate-400 px-1 py-0.5 truncate max-w-[80px]">
                              {row.village || "—"}
                            </td>
                            <td className="border border-slate-400 px-1 py-0.5">{row.khata || "—"}</td>
                            <td className="border border-slate-400 px-1 py-0.5">{row.khasra || "—"}</td>
                            <td className="border border-slate-400 px-1 py-0.5">{row.area || "—"}</td>
                            <td className="border border-slate-400 px-1 py-0.5 truncate max-w-[56px]">
                              {row.state || data.stateName || "—"}
                            </td>
                            <td className="border border-slate-400 px-1 py-0.5 truncate max-w-[60px]">
                              {row.subDist || "—"}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="border border-slate-400 py-2 text-slate-400">
                            No land records added
                          </td>
                        </tr>
                      )}
                      {extraCount > 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="border border-slate-400 py-0.5 font-bold text-slate-800 bg-slate-50"
                          >
                            (+{extraCount} more records)
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div>
              <div className="h-[2px] bg-gradient-to-r from-[#d97706] via-[#f59e0b] to-[#d97706]" />
              <div className="px-6 py-1.5 bg-[#dde7cc]/80 flex items-center justify-between text-[10.5px] font-bold text-slate-900">
                <span>☎ 1800-180-1551</span>
                <span>🌐 www.agristack.gov.in</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Template 2: Mera Kisan Card / Agri Card (matches champa_devi_agri_card (1).pdf)
  return (
    <div className="flex flex-col xl:flex-row items-center justify-center gap-5 overflow-x-auto py-1">
      {/* FRONT */}
      <div className="shrink-0">
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-center">
          Front Side (85.6 × 54 mm)
        </div>
        <div
          ref={frontRef}
          style={{
            width: 428,
            height: 270,
            background: "linear-gradient(135deg, #ecf4ed 0%, #ffffff 52%, #dfece1 100%)",
          }}
          className="relative rounded-[11px] border-[1.5px] border-[#107c41] shadow-md overflow-hidden flex flex-col justify-between text-slate-900 select-none"
        >
          {/* Decorative leaf bottom-left */}
          <svg
            width="54"
            height="54"
            viewBox="0 0 64 64"
            fill="none"
            className="absolute left-1 bottom-6 opacity-80 pointer-events-none"
          >
            <path d="M6 58C12 36 28 24 52 16C44 38 28 50 6 58Z" fill="#22c55e" fillOpacity="0.45" />
            <path d="M6 58C20 44 34 32 48 18" stroke="#15803d" strokeWidth="2.2" strokeLinecap="round" />
          </svg>

          {/* Header */}
          <div className="px-4 pt-3 pb-1 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="text-[17px] font-extrabold text-[#107c41]">Agri</span>
              <svg width="15" height="18" viewBox="0 0 20 24" fill="none">
                <path d="M10 21V8" stroke="#107c41" strokeWidth="2" />
                <path d="M10 13C6 12 4 8.5 4 5C7.5 5 10 7.5 10 11" fill="#22c55e" />
                <path d="M10 10C13.5 9 16 6 16 3C12.5 3 10 5 10 8.5" fill="#ca8a04" />
              </svg>
              <span className="text-[17px] font-extrabold text-[#b49328]">Card</span>
            </div>
            <div className="text-[16px] font-extrabold text-[#c9a227]">मेरा किसान कार्ड</div>
          </div>

          {/* Body */}
          <div className="px-4 pt-1 flex items-start gap-3 flex-1">
            {/* Photo */}
            <div className="w-[82px] h-[98px] rounded-md border border-slate-200 bg-white overflow-hidden shadow-xs shrink-0">
              {data.photoDataUrl ? (
                <img src={data.photoDataUrl} alt="Farmer" className="w-full h-full object-cover" />
              ) : (
                <PhotoPlaceholder />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 leading-tight">
              <div className="text-[14px] font-extrabold text-slate-900 truncate">
                {data.nameEng || "—"}
              </div>
              <div className="text-[12px] font-bold text-[#107c41] truncate mt-0.5">
                {data.nameHin || "—"}
              </div>
              <div className="text-[10px] font-semibold text-slate-700 truncate mt-0.5">
                {data.relationType}: {data.relativeName || "—"}
              </div>

              <div className="mt-2 grid grid-cols-[48px_1fr] gap-y-1 text-[10px]">
                <span className="text-slate-600 font-medium">जन्म:</span>
                <span className="font-bold text-slate-900">{data.dob || "—"}</span>

                <span className="text-slate-600 font-medium">लिंग:</span>
                <span className="font-bold text-slate-900">{data.gender}</span>

                <span className="text-slate-600 font-medium">मोबाईल:</span>
                <span className="font-bold text-slate-900">{data.mobile || "—"}</span>

                <span className="text-slate-600 font-medium">आधार:</span>
                <span className="font-bold text-slate-900">{aadhaarDisplay}</span>
              </div>
            </div>

            {/* QR Code */}
            <div className="self-center p-1 bg-white rounded border border-slate-200 shrink-0">
              <QrCodeImg value={qrPayload} size={78} />
            </div>
          </div>

          {/* Farmer ID + Footer */}
          <div>
            <div className="text-center pb-1.5">
              <span className="text-[11px] font-bold text-[#107c41] tracking-wide">FARMER ID: </span>
              <span className="text-[14px] font-extrabold text-[#107c41] tracking-wider">
                {data.farmerId || "00000000000"}
              </span>
            </div>
            <div className="bg-[#107c41] text-white px-3.5 py-1.5 flex items-center justify-between text-[8.5px]">
              <span className="italic opacity-95">
                This card is only for personal use not for Govt. issue card.
              </span>
              <span className="font-bold text-[10px]">फार्मर आईडी</span>
            </div>
          </div>
        </div>
      </div>

      {/* BACK */}
      <div className="shrink-0">
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-center">
          Back Side (85.6 × 54 mm)
        </div>
        <div
          ref={backRef}
          style={{
            width: 428,
            height: 270,
            background: "linear-gradient(135deg, #ecf4ed 0%, #ffffff 52%, #dfece1 100%)",
          }}
          className="relative rounded-[11px] border-[1.5px] border-[#107c41] shadow-md overflow-hidden flex flex-col justify-between text-slate-900 select-none"
        >
          {/* Header */}
          <div className="px-4 pt-3 pb-1 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="text-[17px] font-extrabold text-[#107c41]">Agri</span>
              <svg width="15" height="18" viewBox="0 0 20 24" fill="none">
                <path d="M10 21V8" stroke="#107c41" strokeWidth="2" />
                <path d="M10 13C6 12 4 8.5 4 5C7.5 5 10 7.5 10 11" fill="#22c55e" />
                <path d="M10 10C13.5 9 16 6 16 3C12.5 3 10 5 10 8.5" fill="#ca8a04" />
              </svg>
              <span className="text-[17px] font-extrabold text-[#b49328]">Card</span>
            </div>
            <div className="text-[16px] font-extrabold text-[#c9a227]">मेरा किसान कार्ड</div>
          </div>

          {/* Address + Table */}
          <div className="px-4 flex-1 flex flex-col gap-1.5 min-h-0">
            <div className="text-[10px] font-bold text-slate-800 truncate">
              <span className="text-[#107c41]">पता: </span>
              {data.address || "—"}
            </div>

            <div className="overflow-hidden rounded-md border border-[#107c41]/50 bg-white/85">
              <table className="w-full border-collapse text-[8.5px] text-center">
                <thead>
                  <tr className="bg-[#e8f5ec] text-[#107c41] font-extrabold">
                    <th className="border-b border-r border-[#107c41]/30 px-1 py-1">State</th>
                    <th className="border-b border-r border-[#107c41]/30 px-1 py-1">District</th>
                    <th className="border-b border-r border-[#107c41]/30 px-1 py-1">Sub Dist</th>
                    <th className="border-b border-r border-[#107c41]/30 px-1 py-1">Vill</th>
                    <th className="border-b border-r border-[#107c41]/30 px-1 py-1">S.No</th>
                    <th className="border-b border-r border-[#107c41]/30 px-1 py-1">S/S</th>
                    <th className="border-b border-[#107c41]/30 px-1 py-1">Area</th>
                  </tr>
                </thead>
                <tbody className="font-semibold text-slate-800">
                  {data.landRecords.slice(0, 5).map((row) => (
                    <tr key={row.id} className="border-b border-slate-200 last:border-b-0">
                      <td className="border-r border-slate-200 px-1 py-1 truncate max-w-[46px]">
                        {row.state || data.stateName || "—"}
                      </td>
                      <td className="border-r border-slate-200 px-1 py-1 truncate max-w-[50px]">
                        {row.district || "—"}
                      </td>
                      <td className="border-r border-slate-200 px-1 py-1 truncate max-w-[60px]">
                        {row.subDist || "—"}
                      </td>
                      <td className="border-r border-slate-200 px-1 py-1 truncate max-w-[54px]">
                        {row.village || "—"}
                      </td>
                      <td className="border-r border-slate-200 px-1 py-1">{row.khata || "—"}</td>
                      <td className="border-r border-slate-200 px-1 py-1">{row.khasra || "—"}</td>
                      <td className="px-1 py-1 font-bold text-[#107c41]">{row.area || "—"}</td>
                    </tr>
                  ))}
                  {data.landRecords.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-3 text-slate-400">
                        No land details added
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-[#107c41] text-white px-3.5 py-1.5 flex items-center justify-between text-[8.5px]">
            <span className="italic opacity-95">
              This card is only for personal use not for Govt. issue card.
            </span>
            <span className="font-bold text-[10px]">फार्मर आईडी</span>
          </div>
        </div>
      </div>
    </div>
  );
}
