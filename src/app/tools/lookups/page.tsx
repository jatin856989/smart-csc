"use client";

import React, { useState } from "react";
import { SearchCode, Building2, MapPin, Loader2, CheckCircle2, XCircle } from "lucide-react";

interface IfscResult {
  BANK: string;
  IFSC: string;
  BRANCH: string;
  ADDRESS: string;
  CITY: string;
  DISTRICT: string;
  STATE: string;
  MICR?: string;
  CONTACT?: string;
  UPI?: boolean;
  NEFT?: boolean;
  RTGS?: boolean;
  IMPS?: boolean;
}

interface PostOfficeItem {
  Name: string;
  BranchType: string;
  DeliveryStatus: string;
  District: string;
  State: string;
  Pincode: string;
  Block?: string;
}

export default function LiveLookupsPage() {
  const [tab, setTab] = useState<"ifsc" | "pincode" | "postoffice">("ifsc");

  // IFSC State
  const [ifscInput, setIfscInput] = useState("SBIN0000691");
  const [ifscLoading, setIfscLoading] = useState(false);
  const [ifscResult, setIfscResult] = useState<IfscResult | null>(null);
  const [ifscError, setIfscError] = useState<string | null>(null);

  // Pincode / Post Office State
  const [pinInput, setPinInput] = useState("136135");
  const [poInput, setPoInput] = useState("Shahbad");
  const [postalLoading, setPostalLoading] = useState(false);
  const [postalResults, setPostalResults] = useState<PostOfficeItem[]>([]);
  const [postalError, setPostalError] = useState<string | null>(null);

  const searchIfsc = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = ifscInput.trim().toUpperCase();
    if (!code) return;
    setIfscLoading(true);
    setIfscError(null);
    setIfscResult(null);
    try {
      const res = await fetch(`https://ifsc.razorpay.com/${encodeURIComponent(code)}`);
      if (!res.ok) throw new Error("IFSC code not found");
      const json: IfscResult = await res.json();
      setIfscResult(json);
    } catch {
      setIfscError(`No bank branch found for IFSC "${code}". Please check the 11-character code.`);
    } finally {
      setIfscLoading(false);
    }
  };

  const searchPostal = async (mode: "pincode" | "postoffice", e: React.FormEvent) => {
    e.preventDefault();
    const q = (mode === "pincode" ? pinInput : poInput).trim();
    if (!q) return;
    setPostalLoading(true);
    setPostalError(null);
    setPostalResults([]);
    try {
      const url =
        mode === "pincode"
          ? `https://api.postalpincode.in/pincode/${encodeURIComponent(q)}`
          : `https://api.postalpincode.in/postoffice/${encodeURIComponent(q)}`;
      const res = await fetch(url);
      const data = await res.json();
      const first = Array.isArray(data) ? data[0] : null;
      if (!first || first.Status !== "Success" || !Array.isArray(first.PostOffice)) {
        throw new Error(first?.Message || "No records found");
      }
      setPostalResults(first.PostOffice);
    } catch (err) {
      setPostalError(err instanceof Error ? err.message : "Lookup failed");
    } finally {
      setPostalLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
          <SearchCode className="w-3 h-3" /> LIVE LOOKUP
        </span>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
          IFSC, Pincode &amp; Post Office Finder
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Real-time official Indian bank &amp; postal directory lookups.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "ifsc", label: "IFSC Bank Lookup", Icon: Building2 },
          { id: "pincode", label: "Pincode to Area", Icon: MapPin },
          { id: "postoffice", label: "Post Office Search", Icon: SearchCode },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as typeof tab)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              tab === id
                ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* IFSC Panel */}
      {tab === "ifsc" && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-5">
          <form onSubmit={searchIfsc} className="flex flex-col sm:flex-row gap-3">
            <input
              value={ifscInput}
              onChange={(e) => setIfscInput(e.target.value.toUpperCase())}
              placeholder="Enter 11-character IFSC (e.g. SBIN0000691)"
              maxLength={11}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono uppercase focus:outline-none focus:border-teal-500"
            />
            <button
              type="submit"
              disabled={ifscLoading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {ifscLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Building2 className="w-4 h-4" />}
              Fetch Bank Details
            </button>
          </form>

          {ifscError && (
            <div className="rounded-xl p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              {ifscError}
            </div>
          )}

          {ifscResult && (
            <div className="rounded-xl border border-teal-200 dark:border-teal-900 bg-teal-50/40 dark:bg-teal-950/20 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-200/70 dark:border-teal-900 pb-3">
                <div>
                  <div className="text-base font-extrabold text-slate-900 dark:text-white">
                    {ifscResult.BANK}
                  </div>
                  <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                    Branch: {ifscResult.BRANCH} · IFSC: {ifscResult.IFSC}
                  </div>
                </div>
                {ifscResult.MICR && (
                  <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono font-semibold">
                    MICR: {ifscResult.MICR}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">Address: </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{ifscResult.ADDRESS}</span>
                </div>
                <div>
                  <span className="text-slate-500">District / State: </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {ifscResult.DISTRICT}, {ifscResult.STATE}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(["UPI", "IMPS", "NEFT", "RTGS"] as const).map((flag) => {
                  const enabled = Boolean(ifscResult[flag]);
                  return (
                    <span
                      key={flag}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        enabled
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-slate-200 text-slate-500 dark:bg-slate-800"
                      }`}
                    >
                      {enabled ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {flag}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pincode & Post Office Panels */}
      {(tab === "pincode" || tab === "postoffice") && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-5">
          <form onSubmit={(e) => searchPostal(tab, e)} className="flex flex-col sm:flex-row gap-3">
            <input
              value={tab === "pincode" ? pinInput : poInput}
              onChange={(e) =>
                tab === "pincode" ? setPinInput(e.target.value) : setPoInput(e.target.value)
              }
              placeholder={
                tab === "pincode"
                  ? "Enter 6-digit Indian PIN code (e.g. 136135)"
                  : "Enter Post Office / Town name (e.g. Shahbad)"
              }
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:border-teal-500"
            />
            <button
              type="submit"
              disabled={postalLoading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {postalLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
              Search India Post
            </button>
          </form>

          {postalError && (
            <div className="rounded-xl p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              {postalError}
            </div>
          )}

          {postalResults.length > 0 && (
            <>
              {/* Mobile stacked cards */}
              <div className="md:hidden space-y-2.5">
                {postalResults.map((po, idx) => (
                  <div
                    key={`m_${po.Name}_${idx}`}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-1.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-slate-900 dark:text-white">{po.Name}</div>
                      <span className="shrink-0 font-mono font-bold text-teal-600 dark:text-teal-400">
                        {po.Pincode}
                      </span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      {po.Block || "—"} · {po.BranchType}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-slate-500">
                        {po.District}, {po.State}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        {po.DeliveryStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden md:block">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="text-left text-[11px] font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <th className="py-2 pr-3">Post Office</th>
                      <th className="py-2 pr-3">PIN Code</th>
                      <th className="py-2 pr-3">Block / Branch Type</th>
                      <th className="py-2 pr-3">District</th>
                      <th className="py-2 pr-3">State</th>
                      <th className="py-2">Delivery</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {postalResults.map((po, idx) => (
                      <tr key={`${po.Name}_${idx}`}>
                        <td className="py-2.5 pr-3 font-bold text-slate-900 dark:text-white">{po.Name}</td>
                        <td className="py-2.5 pr-3 font-mono font-semibold text-teal-600 dark:text-teal-400">
                          {po.Pincode}
                        </td>
                        <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">
                          {po.Block || "—"} · {po.BranchType}
                        </td>
                        <td className="py-2.5 pr-3">{po.District}</td>
                        <td className="py-2.5 pr-3">{po.State}</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                            {po.DeliveryStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
