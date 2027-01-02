"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  Upload,
  RotateCcw,
  PenTool,
  Camera,
  Trash2,
  Check,
  X,
  FileText,
  Printer,
  FileDown,
  Loader2,
  Lock,
  Scissors,
} from "lucide-react";
import { PanCardData } from "@/lib/types";
import { QrCodeImg } from "@/components/QrCodeImg";
import { CardActionToolbar } from "@/components/CardActionToolbar";
import { CardPairGrid, ResponsiveCardFrame } from "@/components/ResponsiveCardFrame";
import { PhotoCropModal } from "@/components/PhotoCropModal";
import { useServicePayment } from "@/lib/useServicePayment";
import { downloadA4SheetAsPdf, printA4Sheet } from "@/lib/cardExport";

const DEFAULT_PAN: PanCardData = {
  cardType: "NSDL",
  panNumber: "ABCDE1234F",
  name: "VINIT KUMAR BANSAL",
  fatherName: "SURENDER KUMAR BANSAL",
  dob: "14/05/1992",
  gender: "Male",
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

/** Authentic CR80 PAN Front Card (428 x 270 px) matching official NSDL/UTIITSL layout */
function PanFrontCardContent({
  data,
  qrPayload,
  onPhotoClick,
  onSignClick,
}: {
  data: PanCardData;
  qrPayload: string;
  onPhotoClick?: () => void;
  onSignClick?: () => void;
}) {
  return (
    <div
      className="relative w-[428px] h-[270px] overflow-hidden select-none text-slate-950"
      style={{
        backgroundImage: "url('/templates/pan-front-bg.png')",
        backgroundSize: "100% 100%",
        backgroundRepeat: "no-repeat",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      {/* Photo Box (left, directly below INCOME TAX DEPARTMENT) */}
      <div
        onClick={onPhotoClick}
        title={onPhotoClick ? "Click to upload photo" : undefined}
        className={`absolute left-[13px] top-[76px] w-[78px] h-[73px] bg-white overflow-hidden flex items-center justify-center ${
          onPhotoClick ? "cursor-pointer" : ""
        }`}
      >
        {data.photoDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.photoDataUrl}
            alt="Photo"
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[8px] text-slate-400 font-semibold text-center px-1">
            <span>PHOTO</span>
            {onPhotoClick && <span className="text-[7px] text-sky-600 mt-0.5">+ Upload</span>}
          </div>
        )}
      </div>

      {/* Center Permanent Account Number Heading & PAN */}
      <div className="absolute left-[96px] top-[75px] w-[184px] text-center leading-tight">
        <div className="text-[11px] font-bold text-[#1e3a5f]">
          स्थायी लेखा संख्या कार्ड
        </div>
        <div className="text-[10px] font-bold text-[#1e3a5f] mt-[1px]">
          Permanent Account Number Card
        </div>
        <div className="text-[18.5px] font-extrabold tracking-[0.04em] text-slate-950 mt-[7px]">
          {(data.panNumber || "ABCDE1234F").toUpperCase()}
        </div>
      </div>

      {/* Right Enhanced QR Code Box */}
      <div className="absolute right-[18px] top-[76px] w-[124px] h-[124px] bg-white p-[4px] flex items-center justify-center">
        <QrCodeImg value={qrPayload} size={116} />
      </div>

      {/* Holder Name, Father's Name, DOB (Bottom-Left) */}
      <div className="absolute left-[13px] top-[153px] w-[235px] leading-[1.15]">
        <div>
          <div className="text-[8.5px] font-bold text-[#2b4c7e]">नाम / Name</div>
          <div className="text-[11.5px] font-extrabold text-slate-950 uppercase truncate mt-[1px]">
            {(data.name || "—").toUpperCase()}
          </div>
        </div>

        <div className="mt-[6px]">
          <div className="text-[8.5px] font-bold text-[#2b4c7e]">
            पिता का नाम / Father&apos;s Name
          </div>
          <div className="text-[11px] font-extrabold text-slate-950 uppercase truncate mt-[1px]">
            {(data.fatherName || "—").toUpperCase()}
          </div>
        </div>

        <div className="mt-[6px]">
          <div className="text-[8px] font-bold text-[#2b4c7e] leading-[1.08]">
            जन्म की तारीख /
            <br />
            Date of Birth
          </div>
          <div className="text-[11px] font-extrabold text-slate-950 mt-[2px]">
            {data.dob || "—"}
          </div>
        </div>
      </div>

      {/* Signature Strip (Bottom-Center) */}
      <div className="absolute left-[131px] bottom-[11px] w-[122px] text-center">
        <div
          onClick={onSignClick}
          title={onSignClick ? "Click to upload signature" : undefined}
          className={`w-[122px] h-[25px] bg-[#f7e7e7]/90 border border-rose-300/60 flex items-center justify-center overflow-hidden px-1 ${
            onSignClick ? "cursor-pointer" : ""
          }`}
        >
          {data.signatureDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.signatureDataUrl}
              alt="Signature"
              className="max-w-full max-h-full object-contain mix-blend-multiply"
            />
          ) : (
            <span className="text-[7.5px] text-slate-400 italic">
              {onSignClick ? "+ Upload Sign" : ""}
            </span>
          )}
        </div>
        <div className="text-[8.5px] font-bold text-[#1e3a5f] mt-[2px]">
          हस्ताक्षर / Signature
        </div>
      </div>
    </div>
  );
}

/** Authentic CR80 PAN Back Card (428 x 270 px) */
function PanBackCardContent({ cardType }: { cardType: PanCardData["cardType"] }) {
  if (cardType === "NSDL") {
    return (
      <div
        className="relative w-[428px] h-[270px] overflow-hidden select-none"
        style={{
          backgroundImage: "url('/templates/pan-back-nsdl.png')",
          backgroundSize: "100% 100%",
          backgroundRepeat: "no-repeat",
        }}
      />
    );
  }

  // UTIITSL Back Card with authentic PAN background + hologram
  return (
    <div
      className="relative w-[428px] h-[270px] overflow-hidden select-none text-slate-900 p-[18px]"
      style={{
        backgroundImage: "url('/templates/pan-back-blank.png')",
        backgroundSize: "100% 100%",
        backgroundRepeat: "no-repeat",
        fontFamily: "Georgia, 'Times New Roman', serif",
      }}
    >
      {/* Hologram top-right */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/templates/pan-hologram.png"
        alt="Hologram"
        className="absolute right-[18px] top-[20px] w-[86px] h-[90px] object-cover"
      />
      <div className="w-[290px] text-[10.5px] leading-[1.35] space-y-2.5 text-slate-900">
        <div>
          <div className="font-bold">इस कार्ड के खोने/पाने पर कृपया सूचित करें/लौटाएं :</div>
          <div>
            आयकर पैन सेवा इकाई, यूटीआईआईटीएसएल
            <br />
            प्लॉट नं. 3, सेक्टर 11, सीबीडी बेलापुर,
            <br />
            नवी मुंबई - 400 614.
          </div>
        </div>
        <div>
          <div className="italic font-bold">
            If this card is lost / someone&apos;s lost card is found, please inform / return to :
          </div>
          <div className="mt-1">
            Income Tax PAN Services Unit, UTIITSL
            <br />
            Plot No. 3, Sector 11, CBD Belapur,
            <br />
            Navi Mumbai - 400 614.
          </div>
        </div>
        <div className="pt-1 text-[10px]">
          Tel: 91-22-6793 1300
          <br />
          e-mail: utiitsl.gsd@utiitsl.com
        </div>
      </div>
    </div>
  );
}

/** Responsive wrapper for the 794px Full A4 e-PAN Sheet */
function ResponsiveA4SheetFrame({
  sheetRef,
  locked,
  children,
}: {
  sheetRef: React.RefObject<HTMLDivElement | null>;
  locked: boolean;
  children: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const SHEET_W = 794;
  const SHEET_H = 1080;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const avail = el.clientWidth;
      if (avail > 0) {
        setScale(Math.min(1, avail / SHEET_W));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full flex justify-center">
      <div
        className="relative overflow-hidden shadow-lg rounded-lg border border-slate-300 dark:border-slate-700 bg-white"
        style={{
          width: Math.round(SHEET_W * scale),
          height: Math.round(SHEET_H * scale),
        }}
      >
        <div
          style={{
            width: SHEET_W,
            height: SHEET_H,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <div ref={sheetRef} className="w-[794px] h-[1080px] bg-white">
            {children}
          </div>
        </div>

        {locked && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden select-none"
            style={{ background: "rgba(15, 23, 42, 0.06)" }}
          >
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-12 -rotate-24 scale-110 opacity-40">
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className="text-sm font-black tracking-[0.22em] text-slate-900 uppercase whitespace-nowrap"
                >
                  SEVACRAFT PREVIEW
                </span>
              ))}
            </div>
            <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-slate-900/85 text-white text-[10px] font-bold tracking-wider uppercase shadow">
              Preview Only · Unlock to Download
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PanCardPage() {
  const [data, setData] = useState<PanCardData>(DEFAULT_PAN);
  const [viewMode, setViewMode] = useState<"sheet" | "cards">("sheet");
  const [busySheet, setBusySheet] = useState<null | "pdf" | "print">(null);
  const [cropTarget, setCropTarget] = useState<{
    src: string;
    field: "photoDataUrl" | "signatureDataUrl";
  } | null>(null);
  const [drawSignOpen, setDrawSignOpen] = useState(false);

  const frontRef = useRef<HTMLDivElement | null>(null);
  const backRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const signInputRef = useRef<HTMLInputElement | null>(null);

  const payment = useServicePayment(
    "pan-card",
    JSON.stringify([
      data.cardType,
      data.panNumber,
      data.name,
      data.fatherName,
      data.dob,
      data.gender,
      data.photoDataUrl?.length || 0,
      data.signatureDataUrl?.length || 0,
    ])
  );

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
    gender: data.gender,
  });

  const handleSheetAction = async (mode: "pdf" | "print") => {
    if (!sheetRef.current) return;
    if (payment.isLocked) {
      await payment.startPayment(`ePAN_${data.panNumber.toUpperCase()}`);
      return;
    }
    setBusySheet(mode);
    try {
      if (mode === "pdf") {
        await downloadA4SheetAsPdf(sheetRef.current, `ePAN_${data.panNumber.toUpperCase()}_A4.pdf`);
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serviceId: "pan-card",
            action: "pdf",
            detail: `ePAN_${data.panNumber.toUpperCase()}_A4`,
          }),
        }).catch(() => {});
      } else {
        await printA4Sheet(sheetRef.current, `e-PAN ${data.panNumber.toUpperCase()}`);
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serviceId: "pan-card",
            action: "print",
            detail: `ePAN_${data.panNumber.toUpperCase()}_A4`,
          }),
        }).catch(() => {});
      }
    } catch (err) {
      console.error(err);
      alert("Export failed. Please try again.");
    } finally {
      setBusySheet(null);
    }
  };

  const nowDate = new Date().toISOString().slice(0, 10).replace(/-/g, ".");

  return (
    <div className="space-y-6">
      {/* Hidden File Inputs */}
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

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
            <CreditCard className="w-3 h-3" /> OFFICIAL STYLE e-PAN &amp; PVC STUDIO
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            PAN Card Maker (Full e-PAN Sheet + CR80 PVC)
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

      {/* Live Preview Container */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          {/* View Mode Toggle */}
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 self-start">
            <button
              type="button"
              onClick={() => setViewMode("sheet")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === "sheet"
                  ? "bg-sky-600 text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Full e-PAN A4 Sheet
            </button>
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === "cards"
                  ? "bg-sky-600 text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" /> CR80 PVC Cards (Front &amp; Back)
            </button>
          </div>

          {/* Export Actions */}
          {viewMode === "sheet" ? (
            <div className="flex flex-wrap items-center gap-2">
              {payment.isLocked ? (
                !payment.authenticated ? (
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                  >
                    <Lock className="w-3.5 h-3.5" /> Sign In to Unlock (₹{payment.price})
                  </Link>
                ) : payment.needsTopup ? (
                  <Link
                    href="/wallet"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-sm"
                  >
                    Add Money (Bal ₹{payment.walletBalance} / Need ₹{payment.price})
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={payment.paying}
                    onClick={() => payment.startPayment(`ePAN_${data.panNumber.toUpperCase()}`)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {payment.paying ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                    Pay ₹{payment.price} from Wallet to Unlock Sheet &amp; PVC
                  </button>
                )
              ) : (
                <>
                  <button
                    type="button"
                    disabled={busySheet !== null}
                    onClick={() => handleSheetAction("print")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {busySheet === "print" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Printer className="w-3.5 h-3.5" />
                    )}
                    Print Full e-PAN Sheet
                  </button>
                  <button
                    type="button"
                    disabled={busySheet !== null}
                    onClick={() => handleSheetAction("pdf")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white dark:text-slate-900 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {busySheet === "pdf" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <FileDown className="w-3.5 h-3.5" />
                    )}
                    Download Full e-PAN PDF
                  </button>
                </>
              )}
            </div>
          ) : (
            <CardActionToolbar
              frontRef={frontRef}
              backRef={backRef}
              filePrefix={`PAN_${data.panNumber.toUpperCase()}`}
              payment={payment}
            />
          )}
        </div>

        {/* FULL e-PAN A4 SHEET PREVIEW */}
        {viewMode === "sheet" && (
          <ResponsiveA4SheetFrame sheetRef={sheetRef} locked={payment.isLocked}>
            <div
              className="w-[794px] h-[1080px] bg-white p-[26px] text-slate-900 flex flex-col justify-between select-none"
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
            >
              {/* Top Section: Header + Details Table + Photo/Sign/QR + Guidelines */}
              <div className="border border-sky-700/60">
                {/* Sky-Blue Header Banner */}
                <div
                  className="py-3 px-4 text-center border-b border-sky-700/50"
                  style={{
                    background:
                      "linear-gradient(180deg, #98d4f4 0%, #7bc4ec 50%, #62b6e5 100%)",
                  }}
                >
                  <div className="text-[15px] font-extrabold text-[#163a5f]">
                    ई- स्थायी लेखा संख्या कार्ड
                  </div>
                  <div className="text-[18px] font-extrabold text-[#0f2d4a] tracking-tight mt-0.5">
                    e - Permanent Account Number (e-PAN) Card
                  </div>
                  <div className="text-[17px] font-black text-[#0f2d4a] tracking-[0.06em] mt-0.5">
                    {(data.panNumber || "ABCDE1234F").toUpperCase()}
                  </div>
                </div>

                {/* 4-Row Bilingual Details Table */}
                <div className="divide-y divide-white text-[13px]">
                  {[
                    { label: "नाम / Name", value: (data.name || "—").toUpperCase() },
                    {
                      label: "पिता का नाम / Father's name",
                      value: (data.fatherName || "—").toUpperCase(),
                    },
                    { label: "जन्म की तारीख / Date of Birth", value: data.dob || "—" },
                    { label: "लिंग / Gender", value: data.gender },
                  ].map((row) => (
                    <div key={row.label} className="grid grid-cols-12">
                      <div className="col-span-4 px-4 py-3 font-bold text-[#123354] bg-[#7bc0e6]/75 border-r border-white">
                        {row.label}
                      </div>
                      <div className="col-span-8 px-4 py-3 font-bold text-slate-900 bg-[#b8dff5]/75">
                        {row.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Photo + Signature + Large QR + Digital Signature Block */}
                <div className="grid grid-cols-12 border-t border-white bg-[#d2ecfa]/75">
                  {/* Photo */}
                  <div className="col-span-4 p-4 flex items-center justify-center border-r border-white">
                    <div
                      onClick={() => photoInputRef.current?.click()}
                      className="w-[126px] h-[132px] bg-white border border-sky-400/70 overflow-hidden flex items-center justify-center cursor-pointer"
                    >
                      {data.photoDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={data.photoDataUrl}
                          alt="Photo"
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <span className="text-[11px] text-slate-400 font-semibold">PHOTO</span>
                      )}
                    </div>
                  </div>

                  {/* Signature */}
                  <div className="col-span-3 p-4 flex flex-col items-center justify-center border-r border-white">
                    <div
                      onClick={() => signInputRef.current?.click()}
                      className="w-full h-[54px] bg-[#f7e7e7] border border-sky-500/40 flex items-center justify-center overflow-hidden px-2 cursor-pointer"
                    >
                      {data.signatureDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={data.signatureDataUrl}
                          alt="Signature"
                          className="max-w-full max-h-full object-contain mix-blend-multiply"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">Signature</span>
                      )}
                    </div>
                    <div className="w-full text-center text-[11px] font-bold text-[#123354] bg-[#7bc0e6]/60 py-1 mt-2">
                      हस्ताक्षर / Signature
                    </div>
                  </div>

                  {/* Large QR + Digital Signature Info */}
                  <div className="col-span-5 p-3 flex items-center justify-around gap-2 bg-white">
                    <div className="p-1 border border-slate-300 bg-white shrink-0">
                      <QrCodeImg value={qrPayload} size={136} />
                    </div>
                    <div className="text-[9.5px] leading-snug text-slate-700 space-y-1">
                      <div className="font-bold text-[#123354] text-[10.5px]">
                        Digitally Verified Format
                      </div>
                      <div>
                        Signed By: Income Tax PAN Services Unit,{" "}
                        {data.cardType === "NSDL" ? "NSDL" : "UTIITSL"}
                      </div>
                      <div>Date: {nowDate}</div>
                      <div>Reason: {data.cardType} e-PAN</div>
                      <div>Location: Mumbai</div>
                    </div>
                  </div>
                </div>

                {/* 4 Bilingual Instructions */}
                <div className="px-5 py-3.5 bg-white border-t border-sky-300 text-[9.6px] leading-[1.42] text-slate-800 space-y-1.5">
                  <div className="flex gap-2">
                    <span className="text-sky-700 font-bold">✓</span>
                    <div>
                      Permanent Account Number (PAN) facilitates Income Tax Department linking of
                      various documents, including payment of taxes, assessment, tax demand, tax
                      arrears, matching of information and easy maintenance &amp; retrieval of
                      electronic information etc. relating to a taxpayer.
                      <div className="text-slate-600">
                        स्थायी लेखा संख्या (पैन) करदाता से संबंधित विभिन्न दस्तावेजों को जोड़ने में
                        आयकर विभाग की सहायता करता है।
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-sky-700 font-bold">✓</span>
                    <div>
                      Quoting of PAN is now mandatory for several transactions specified under
                      Income Tax Act, 1961 (Refer Rule 114B of Income Tax Rules, 1962).
                      <div className="text-slate-600">
                        आयकर अधिनियम, 1961 के तहत निर्दिष्ट कई लेनदेन के लिए पैन का उल्लेख करना अब
                        अनिवार्य है।
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-sky-700 font-bold">✓</span>
                    <div>
                      Possessing or using more than one PAN is against the law &amp; may attract
                      penalty of upto Rs. 10,000.
                      <div className="text-slate-600">
                        एक से अधिक स्थायी लेखा संख्या (पैन) का उपयोग करना कानून के विरुद्ध है और इसके
                        लिए 10,000 रुपये तक का जुर्माना हो सकता है।
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-sky-700 font-bold">✓</span>
                    <div>
                      The PAN Card enclosed contains Enhanced QR Code which is readable by a
                      specific Android Mobile App. Keyword to search this specific Mobile App on
                      Google Play Store is &ldquo;Enhanced QR Code Reader for PAN Card&rdquo;.
                    </div>
                  </div>
                </div>
              </div>

              {/* Dotted Cut Line */}
              <div className="flex items-center gap-2 py-2 text-[10px] text-slate-500">
                <div className="flex-1 border-t border-dashed border-slate-400" />
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Scissors className="w-3 h-3" /> Cut
                </span>
                <div className="flex-1 border-t border-dashed border-slate-400" />
              </div>

              {/* Bottom Cut-Out CR80 Front + Back Side-by-Side (Scaled cleanly to fit 742px inner width) */}
              <div className="border border-dashed border-slate-400 p-3 bg-slate-50/40">
                <div className="flex items-center justify-center gap-3">
                  <div
                    style={{
                      width: 348,
                      height: 220,
                      overflow: "hidden",
                      borderRadius: 8,
                    }}
                  >
                    <div
                      style={{
                        width: 428,
                        height: 270,
                        transform: "scale(0.813)",
                        transformOrigin: "top left",
                      }}
                    >
                      <PanFrontCardContent data={data} qrPayload={qrPayload} />
                    </div>
                  </div>

                  <div
                    style={{
                      width: 348,
                      height: 220,
                      overflow: "hidden",
                      borderRadius: 8,
                    }}
                  >
                    <div
                      style={{
                        width: 428,
                        height: 270,
                        transform: "scale(0.813)",
                        transformOrigin: "top left",
                      }}
                    >
                      <PanBackCardContent cardType={data.cardType} />
                    </div>
                  </div>
                </div>

                <div className="text-[8.5px] text-center text-slate-600 mt-2.5 leading-snug">
                  Electronically issued and Digitally signed ePAN is a valid mode of issue of
                  Permanent Account Number (PAN) post amendments in clause (c) in the Explanation
                  occurring after sub-section (8) of Section 139A of Income Tax Act, 1961 and
                  sub-rule (6) of Rule 114 of the Income Tax Rules, 1962.
                </div>
              </div>
            </div>
          </ResponsiveA4SheetFrame>
        )}

        {/* CR80 PVC CARD PAIR PREVIEW (Exact 85.6 x 54 mm) */}
        {viewMode === "cards" && (
          <CardPairGrid>
            <ResponsiveCardFrame
              label="Front Side (85.6 × 54 mm)"
              cardRef={frontRef}
              locked={payment.isLocked}
              className="rounded-[10px] shadow-md overflow-hidden"
            >
              <PanFrontCardContent
                data={data}
                qrPayload={qrPayload}
                onPhotoClick={() => photoInputRef.current?.click()}
                onSignClick={() => signInputRef.current?.click()}
              />
            </ResponsiveCardFrame>

            <ResponsiveCardFrame
              label="Back Side (85.6 × 54 mm)"
              cardRef={backRef}
              locked={payment.isLocked}
              className="rounded-[10px] shadow-md overflow-hidden"
            >
              <PanBackCardContent cardType={data.cardType} />
            </ResponsiveCardFrame>
          </CardPairGrid>
        )}
      </div>

      {/* Form + Dedicated Photo & Signature Upload Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">1. Enter PAN Details</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Issuer Type
              </label>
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
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs uppercase font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Holder Name
              </label>
              <input
                value={data.name}
                onChange={(e) => setField("name", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Father&apos;s Name
              </label>
              <input
                value={data.fatherName}
                onChange={(e) => setField("fatherName", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Date of Birth
              </label>
              <input
                value={data.dob}
                onChange={(e) => setField("dob", e.target.value)}
                placeholder="DD/MM/YYYY"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Gender</label>
              <select
                value={data.gender}
                onChange={(e) => setField("gender", e.target.value as PanCardData["gender"])}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Transgender">Transgender</option>
              </select>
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
                // eslint-disable-next-line @next/next/no-img-element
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
                // eslint-disable-next-line @next/next/no-img-element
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
          aspect={cropTarget.field === "signatureDataUrl" ? 3.2 : 0.95}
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
