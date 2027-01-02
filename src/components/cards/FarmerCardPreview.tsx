"use client";

import React from "react";
import { FarmerCardData } from "@/lib/types";
import { QrCodeImg } from "@/components/QrCodeImg";
import { CardPairGrid, ResponsiveCardFrame } from "@/components/ResponsiveCardFrame";

interface FarmerCardPreviewProps {
  data: FarmerCardData;
  frontRef: React.RefObject<HTMLDivElement | null>;
  backRef: React.RefObject<HTMLDivElement | null>;
  onPhotoClick?: () => void;
  locked?: boolean;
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

function formatFarmerIdDisplay(raw: string): string {
  const clean = raw.replace(/\s+/g, "");
  if (clean.length === 11) {
    return `${clean.slice(0, 4)} ${clean.slice(4, 8)} ${clean.slice(8, 11)}`;
  }
  if (clean.length === 12) {
    return `${clean.slice(0, 4)} ${clean.slice(4, 8)} ${clean.slice(8, 12)}`;
  }
  return raw || "0000 0000 000";
}

function StateSealSvg({ stateName }: { stateName: string }) {
  const label = (stateName || "INDIA").toUpperCase().slice(0, 11);
  return (
    <svg width="38" height="38" viewBox="0 0 48 48" fill="none" className="shrink-0">
      <circle cx="24" cy="24" r="21" fill="#fef2f2" stroke="#b91c1c" strokeWidth="2" />
      <circle cx="24" cy="24" r="16" fill="none" stroke="#dc2626" strokeWidth="1" strokeDasharray="2 1.5" />
      <path d="M24 10L27 19H21L24 10Z" fill="#b91c1c" />
      <path d="M15 27C18 22 30 22 33 27" stroke="#15803d" strokeWidth="2" strokeLinecap="round" />
      <text x="24" y="36" textAnchor="middle" fontSize="5" fill="#991b1b" fontWeight="700">
        {label}
      </text>
    </svg>
  );
}

function PhotoPlaceholder() {
  return (
    <div className="w-full h-full bg-slate-100/80 flex flex-col items-center justify-center text-slate-400">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" className="opacity-50">
        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
      </svg>
      <span className="text-[8px] mt-0.5 font-semibold text-emerald-700">+ PHOTO</span>
    </div>
  );
}

export function FarmerCardPreview({
  data,
  frontRef,
  backRef,
  onPhotoClick,
  locked = false,
}: FarmerCardPreviewProps) {
  const aadhaarDisplay = formatAadhaarDisplay(data.aadhaar, data.maskAadhaar);
  const farmerIdDisplay = formatFarmerIdDisplay(data.farmerId);
  const qrPayload = JSON.stringify({
    farmerId: farmerIdDisplay,
    name: data.nameEng,
    dob: data.dob,
    gender: data.gender,
    state: data.stateName,
    aadhaar: aadhaarDisplay,
  });

  // Template 1: Official AgriStack State Registry (Pixel-faithful to original Haryana/India AgriStack card)
  if (data.template === "agristack") {
    const visibleLand = data.landRecords.slice(0, 4);
    const extraCount = Math.max(0, data.landRecords.length - 4);
    const isHaryana = (data.stateName || "").trim().toLowerCase() === "haryana";

    return (
      <CardPairGrid>
        {/* FRONT CARD (CR80: 428 x 270 px) */}
        <ResponsiveCardFrame
          label="Front Side (85.6 × 54 mm)"
          cardRef={frontRef}
          locked={locked}
          className="relative rounded-[10px] shadow-md overflow-hidden text-slate-950 select-none bg-white"
        >
          {/* Official Blank AgriStack Background (wheat watermark, AgriStack logo, Ashoka Emblem, frames & gold strip) */}
          <img
            src="/templates/agristack-front-bg.png"
            alt=""
            className="absolute inset-0 w-full h-full object-fill pointer-events-none"
          />

          {/* Centered Header Titles (between AgriStack logo and Ashoka Emblem) */}
          <div
            className="absolute text-center leading-tight pointer-events-none"
            style={{ left: 92, right: 64, top: 8 }}
          >
            <div className="text-[10.5px] font-bold text-[#c26a0a]">भारत सरकार</div>
            <div
              className="text-[16.5px] font-extrabold text-[#167028] tracking-tight"
              style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
            >
              Government of India
            </div>
          </div>

          {/* Vertical Approval Date (left margin beside photo) */}
          <div
            className="absolute flex items-center justify-center pointer-events-none"
            style={{ left: -34, top: 129, width: 98, height: 14, transform: "rotate(-90deg)" }}
          >
            <span
              className="text-[7.5px] font-bold text-slate-900 whitespace-nowrap tracking-tight"
              style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
            >
              Approval Date: {data.approvalDate || "—"}
            </span>
          </div>

          {/* Farmer Photo (aligned to exact gray frame in template: left=30, top=76, w=94, h=120) */}
          <div
            onClick={onPhotoClick}
            title="Click to upload farmer photo"
            className="absolute overflow-hidden cursor-pointer bg-white/70"
            style={{ left: 30, top: 76, width: 94, height: 120 }}
          >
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

          {/* Farmer Details Grid (aligned cleanly to the right of photo) */}
          <div
            className="absolute text-[10.5px] leading-[1.48] text-slate-950"
            style={{
              left: 136,
              top: 74,
              width: 192,
              fontFamily: "Georgia, 'Times New Roman', 'Noto Sans Devanagari', serif",
            }}
          >
            <div className="grid grid-cols-[54px_1fr] gap-x-1">
              <span className="font-bold">नाम</span>
              <span className="font-bold truncate">{data.nameHin || data.nameEng || "—"}</span>

              <span className="font-bold">Name</span>
              <span className="font-bold truncate">{data.nameEng || "—"}</span>

              <span className="font-bold">Gender</span>
              <span className="font-bold">{data.gender}</span>

              <span className="font-bold">DOB</span>
              <span className="font-bold">{data.dob || "—"}</span>

              <span className="font-bold">Caste</span>
              <span className="font-bold">{data.caste || "—"}</span>

              <span className="font-bold">Area</span>
              <span className="font-bold">{data.areaType}</span>

              <span className="font-bold">Aadhaar</span>
              <span className="font-bold tracking-tight">{aadhaarDisplay}</span>
            </div>
          </div>

          {/* QR Code (aligned to exact white QR frame in template: left=330, top=137, w=80, h=81) */}
          <div
            className="absolute flex items-center justify-center bg-white overflow-hidden"
            style={{ left: 330, top: 137, width: 80, height: 81 }}
          >
            <QrCodeImg value={qrPayload} size={76} />
          </div>

          {/* Farmer ID Row (above the golden divider line at y=233) */}
          <div
            className="absolute text-center whitespace-nowrap"
            style={{
              left: 16,
              right: 98,
              top: 208,
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          >
            <span className="text-[13.5px] font-extrabold text-[#167028]">Farmer ID : </span>
            <span className="text-[13.5px] font-extrabold text-slate-950 tracking-wide">
              {farmerIdDisplay}
            </span>
          </div>

          {/* Bottom State Registry Strip (below the golden divider line y=235..270) */}
          <div
            className="absolute inset-x-0 flex items-center justify-center"
            style={{
              top: 236,
              height: 32,
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          >
            <span className="text-[13px] font-extrabold text-slate-950 tracking-wide">
              {(data.stateName || "India").trim()} Farmer Registry
            </span>
          </div>
        </ResponsiveCardFrame>

        {/* BACK CARD (CR80: 428 x 270 px) */}
        <ResponsiveCardFrame
          label="Back Side (85.6 × 54 mm)"
          cardRef={backRef}
          locked={locked}
          className="relative rounded-[10px] shadow-md overflow-hidden text-slate-950 select-none bg-white"
        >
          {/* Official Blank AgriStack Back Background (wheat watermark, AgriStack logo, state circle, phone & globe icons) */}
          <img
            src="/templates/agristack-back-bg.png"
            alt=""
            className="absolute inset-0 w-full h-full object-fill pointer-events-none"
          />

          {/* Centered Ministry Header */}
          <div
            className="absolute text-center leading-tight pointer-events-none"
            style={{ left: 96, right: 62, top: 10 }}
          >
            <div className="text-[8.5px] font-bold text-[#c26a0a]">
              कृषि एवं किसान कल्याण मंत्रालय
            </div>
            <div
              className="text-[12px] font-extrabold text-[#167028] tracking-tight"
              style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
            >
              Ministry of Agri &amp; Farmers Welfare
            </div>
          </div>

          {/* State Emblem positioned over the top-right golden circle */}
          <div
            className="absolute flex items-center justify-center pointer-events-none"
            style={{ left: 371, top: 4, width: 44, height: 48 }}
          >
            {isHaryana ? (
              <img
                src="/templates/haryana-emblem.png"
                alt="Govt of Haryana"
                className="w-full h-full object-contain"
              />
            ) : (
              <StateSealSvg stateName={data.stateName} />
            )}
          </div>

          {/* Vertical Download Date (left margin) */}
          <div
            className="absolute flex items-center justify-center pointer-events-none"
            style={{ left: -40, top: 142, width: 112, height: 14, transform: "rotate(-90deg)" }}
          >
            <span
              className="text-[7.5px] font-bold text-slate-900 whitespace-nowrap tracking-tight"
              style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
            >
              Download Date : {data.downloadDate || "—"}
            </span>
          </div>

          {/* Address Block */}
          <div
            className="absolute text-[9.5px] leading-[1.3] text-slate-950"
            style={{
              left: 28,
              right: 14,
              top: 61,
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          >
            <div className="font-bold">Address:</div>
            <div className="font-bold line-clamp-2">{data.address || "—"}</div>
          </div>

          {/* Land Records Table */}
          <div
            className="absolute"
            style={{
              left: 28,
              right: 14,
              top: 108,
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          >
            <table className="w-full border-collapse text-[8.5px] text-center table-fixed">
              <thead>
                <tr className="bg-[#f4efdc] text-slate-950 font-bold">
                  <th className="border border-slate-700 px-1 py-[3px] w-[26%]">Village</th>
                  <th className="border border-slate-700 px-1 py-[3px] w-[11%]">Khata</th>
                  <th className="border border-slate-700 px-1 py-[3px] w-[13%]">Khasra</th>
                  <th className="border border-slate-700 px-1 py-[3px] w-[18%]">Area</th>
                  <th className="border border-slate-700 px-1 py-[3px] w-[16%]">State</th>
                  <th className="border border-slate-700 px-1 py-[3px] w-[16%]">Sub Dist</th>
                </tr>
              </thead>
              <tbody className="bg-white/90 font-bold text-slate-950">
                {visibleLand.length > 0 ? (
                  visibleLand.map((row) => (
                    <tr key={row.id}>
                      <td className="border border-slate-600 px-1 py-[2.5px] truncate text-[7px]">
                        {row.village || "—"}
                      </td>
                      <td className="border border-slate-600 px-1 py-[2.5px] truncate">
                        {row.khata || "—"}
                      </td>
                      <td className="border border-slate-600 px-1 py-[2.5px] truncate">
                        {row.khasra || "—"}
                      </td>
                      <td className="border border-slate-600 px-1 py-[2.5px] truncate">
                        {row.area || "—"}
                      </td>
                      <td className="border border-slate-600 px-1 py-[2.5px] truncate">
                        {row.state || data.stateName || "—"}
                      </td>
                      <td className="border border-slate-600 px-1 py-[2.5px] truncate">
                        {row.subDist || "—"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="border border-slate-600 py-2 text-slate-400 font-normal">
                      No land records added
                    </td>
                  </tr>
                )}
                {extraCount > 0 && (
                  <tr>
                    <td colSpan={6} className="border border-slate-600 py-[2px] font-bold text-slate-950 bg-white/95">
                      (+{extraCount} more records)
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Bottom Helpline & Website Text (aligned right next to baked-in phone & globe icons) */}
          <div
            className="absolute flex items-center text-[10.5px] font-bold text-slate-950"
            style={{
              left: 74,
              top: 236,
              height: 32,
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          >
            1800-180-1551
          </div>
          <div
            className="absolute flex items-center text-[10.5px] font-bold text-slate-950"
            style={{
              left: 239,
              top: 236,
              height: 32,
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          >
            www.agristack.gov.in
          </div>
        </ResponsiveCardFrame>
      </CardPairGrid>
    );
  }

  // Template 2: Mera Kisan Card / Agri Card (matches champa_devi_agri_card (1).pdf)
  return (
    <CardPairGrid>
      {/* FRONT */}
      <ResponsiveCardFrame
        label="Front Side (85.6 × 54 mm)"
        cardRef={frontRef}
        locked={locked}
        cardStyle={{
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
          <div
            onClick={onPhotoClick}
            title="Click to upload farmer photo"
            className="w-[82px] h-[98px] rounded-md border border-slate-200 bg-white overflow-hidden shadow-xs shrink-0 cursor-pointer"
          >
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
      </ResponsiveCardFrame>

      {/* BACK */}
      <ResponsiveCardFrame
        label="Back Side (85.6 × 54 mm)"
        cardRef={backRef}
        locked={locked}
        cardStyle={{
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
      </ResponsiveCardFrame>
    </CardPairGrid>
  );
}
