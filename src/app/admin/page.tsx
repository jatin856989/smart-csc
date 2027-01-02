"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  LayoutDashboard,
  Sliders,
  Megaphone,
  IndianRupee,
  Activity,
  Settings,
  LogOut,
  ExternalLink,
  Save,
  Download,
  RefreshCw,
  CheckCircle2,
  Trash2,
  Plus,
  Loader2,
  AlertTriangle,
  KeyRound,
  QrCode,
  Users,
  Check,
  X,
  Ban,
  Wallet,
} from "lucide-react";
import type {
  AuditLog,
  BannerConfig,
  PaymentRecord,
  PopupNoticeConfig,
  ServiceConfig,
  TopupRequest,
  UpiConfig,
  UsageLog,
  WalletTransaction,
} from "@/lib/adminStore";

interface SanitizedUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  balance: number;
  status: "ACTIVE" | "BLOCKED";
  createdAt: string;
  lastLoginAt: string;
}

interface AdminStatePayload {
  username: string;
  site: {
    brandName: string;
    tagline: string;
    supportPhone: string;
    supportEmail: string;
    maintenanceMode: boolean;
    maintenanceMessage: string;
  };
  upi: UpiConfig;
  banner: BannerConfig;
  popup: PopupNoticeConfig;
  services: ServiceConfig[];
  users: SanitizedUser[];
  topupRequests: TopupRequest[];
  walletTxns: WalletTransaction[];
  usageLogs: UsageLog[];
  payments: PaymentRecord[];
  auditLogs: AuditLog[];
}

type AdminTab =
  | "overview"
  | "topups"
  | "users"
  | "services"
  | "banners"
  | "payments"
  | "usage"
  | "settings";

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [state, setState] = useState<AdminStatePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [tab, setTab] = useState<AdminTab>("overview");

  // Filters
  const [payFilter, setPayFilter] = useState<string>("ALL");
  const [usageFilter, setUsageFilter] = useState<string>("ALL");
  const [topupFilter, setTopupFilter] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  // Wallet manual adjustment modal/inline state
  const [adjustTarget, setAdjustTarget] = useState<SanitizedUser | null>(null);
  const [adjustForm, setAdjustForm] = useState({
    type: "CREDIT" as "CREDIT" | "DEBIT",
    amount: 100,
    note: "",
  });

  // Payment screenshot lightbox modal
  const [proofModal, setProofModal] = useState<{
    image: string;
    title: string;
    subtitle: string;
  } | null>(null);

  // Manual / Test Payment modal form
  const [showAddPay, setShowAddPay] = useState(false);
  const [newPay, setNewPay] = useState({
    serviceId: "farmer-id",
    amount: 20,
    status: "PAID" as PaymentRecord["status"],
    gateway: "Razorpay UPI",
    customerRef: "",
  });

  // Password change form
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchState = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/state", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const data: AdminStatePayload = await res.json();
      setState(data);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  const patchState = async (payload: Record<string, unknown>, successMsg: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/state", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        alert(json.error || "Update failed");
        return false;
      }
      setState((prev) => (prev ? { ...prev, ...json } : prev));
      flash(successMsg);
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  };

  const metrics = useMemo(() => {
    if (!state) return null;
    const todayStr = new Date().toISOString().slice(0, 10);
    const paidPayments = state.payments.filter((p) => p.status === "PAID");
    const totalRevenue = paidPayments.reduce((acc, p) => acc + p.amount, 0);
    const todayRevenue = paidPayments
      .filter((p) => p.createdAt.startsWith(todayStr))
      .reduce((acc, p) => acc + p.amount, 0);
    const todayUsage = state.usageLogs.filter((u) => u.timestamp.startsWith(todayStr)).length;
    const activeServices = state.services.filter((s) => s.enabled).length;
    const pendingTopups = (state.topupRequests || []).filter((r) => r.status === "PENDING");
    const pendingTopupAmount = pendingTopups.reduce((acc, r) => acc + r.amount, 0);
    const totalUsers = (state.users || []).length;
    const totalWalletBalance = (state.users || []).reduce((acc, u) => acc + u.balance, 0);

    const byService: Record<string, number> = {};
    for (const u of state.usageLogs) {
      byService[u.serviceName] = (byService[u.serviceName] || 0) + 1;
    }
    const topServices = Object.entries(byService).sort((a, b) => b[1] - a[1]);

    return {
      totalRevenue,
      todayRevenue,
      totalPayments: state.payments.length,
      paidCount: paidPayments.length,
      totalUsage: state.usageLogs.length,
      todayUsage,
      activeServices,
      totalServices: state.services.length,
      topServices,
      pendingTopupsCount: pendingTopups.length,
      pendingTopupAmount,
      totalUsers,
      totalWalletBalance,
    };
  }, [state]);

  if (loading || !state || !metrics) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
        Loading Admin Control Panel...
      </div>
    );
  }

  const filteredPayments = state.payments.filter((p) => {
    if (payFilter !== "ALL" && p.status !== payFilter) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      p.orderId.toLowerCase().includes(q) ||
      p.paymentId.toLowerCase().includes(q) ||
      p.serviceName.toLowerCase().includes(q) ||
      p.customerRef.toLowerCase().includes(q)
    );
  });

  const filteredUsage = state.usageLogs.filter((u) => {
    if (usageFilter !== "ALL" && u.serviceId !== usageFilter) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      u.serviceName.toLowerCase().includes(q) ||
      u.action.toLowerCase().includes(q) ||
      u.detail.toLowerCase().includes(q) ||
      u.ip.toLowerCase().includes(q)
    );
  });

  const filteredTopups = (state.topupRequests || []).filter((r) => {
    if (topupFilter !== "ALL" && r.status !== topupFilter) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      r.userName.toLowerCase().includes(q) ||
      r.userPhone.toLowerCase().includes(q) ||
      r.utr.toLowerCase().includes(q)
    );
  });

  const filteredUsers = (state.users || []).filter((u) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  });

  const TABS: {
    id: AdminTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview", Icon: LayoutDashboard },
    {
      id: "topups",
      label: "Top-Up Requests",
      Icon: QrCode,
      badge: metrics.pendingTopupsCount > 0 ? metrics.pendingTopupsCount : undefined,
    },
    { id: "users", label: "Users & Wallets", Icon: Users },
    { id: "services", label: "Services & Pricing", Icon: Sliders },
    { id: "banners", label: "Banners & Notices", Icon: Megaphone },
    { id: "payments", label: "Payments", Icon: IndianRupee },
    { id: "usage", label: "Usage & Logs", Icon: Activity },
    { id: "settings", label: "Settings & Audit", Icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold tracking-tight truncate">
              SevaCraft Admin Control Panel
            </div>
            <div className="text-[10px] text-emerald-400">
              Signed in as <span className="font-bold">{state.username}</span>
              {state.site.maintenanceMode && (
                <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                  MAINTENANCE ON
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchState}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            href="/"
            target="_blank"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
          >
            <ExternalLink className="w-3.5 h-3.5" /> View Live Portal
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-xs font-semibold text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 overflow-x-auto">
        <div className="max-w-7xl mx-auto flex items-center gap-1.5 py-2.5">
          {TABS.map(({ id, label, Icon, badge }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setSearchTerm("");
              }}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                tab === id
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
              {badge !== undefined && (
                <span
                  className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    tab === id ? "bg-white text-emerald-700" : "bg-amber-500 text-white"
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Payment Screenshot Lightbox Modal */}
      {proofModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setProofModal(null)}
        >
          <div
            className="max-w-lg w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-extrabold truncate">{proofModal.title}</div>
                <div className="text-[11px] font-mono text-slate-500 truncate">{proofModal.subtitle}</div>
              </div>
              <button
                type="button"
                onClick={() => setProofModal(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-100 dark:bg-slate-950 flex items-center justify-center max-h-[75vh] overflow-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={proofModal.image}
                alt="Payment screenshot full view"
                className="max-w-full max-h-[68vh] rounded-xl shadow-md object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-900 text-white border border-emerald-500/40 shadow-2xl text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 lg:p-6 space-y-6">
        {/* ================= OVERVIEW ================= */}
        {tab === "overview" && (
          <div className="space-y-6">
            {metrics.pendingTopupsCount > 0 && (
              <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-amber-950 dark:text-amber-200">
                  <QrCode className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <span className="font-extrabold">
                      {metrics.pendingTopupsCount} Pending UPI Top-Up Request
                      {metrics.pendingTopupsCount > 1 ? "s" : ""}
                    </span>{" "}
                    totalling <span className="font-extrabold">₹{metrics.pendingTopupAmount}</span> awaiting your verification.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("topups")}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                >
                  Verify &amp; Approve Now →
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
                <div className="text-xs font-semibold text-slate-500">Total Revenue</div>
                <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                  ₹{metrics.totalRevenue.toLocaleString("en-IN")}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Today: ₹{metrics.todayRevenue} · {metrics.paidCount} paid orders
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
                <div className="text-xs font-semibold text-slate-500">Registered Users</div>
                <div className="text-2xl font-extrabold text-sky-600 mt-1">
                  {metrics.totalUsers}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Wallet Balance Held: ₹{metrics.totalWalletBalance.toLocaleString("en-IN")}
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
                <div className="text-xs font-semibold text-slate-500">Total Card / Tool Uses</div>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {metrics.totalUsage}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Today: {metrics.todayUsage} actions · {metrics.activeServices}/{metrics.totalServices} live
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
                <div className="text-xs font-semibold text-slate-500">Pending UPI Top-Ups</div>
                <div className="text-2xl font-extrabold mt-1">
                  {metrics.pendingTopupsCount > 0 ? (
                    <span className="text-amber-500">{metrics.pendingTopupsCount} (₹{metrics.pendingTopupAmount})</span>
                  ) : (
                    <span className="text-emerald-600">0 Pending</span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  UPI: {state.upi?.upiId || "Not set"}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Service Breakdown */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <h2 className="text-sm font-bold">Usage by Service</h2>
                {metrics.topServices.length === 0 ? (
                  <p className="text-xs text-slate-400 py-8 text-center">
                    No portal usage recorded yet. Every print, PDF/PNG download, or lookup on the public portal appears here automatically.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {metrics.topServices.map(([name, count]) => {
                      const pct = Math.max(8, Math.round((count / metrics.totalUsage) * 100));
                      return (
                        <div key={name} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold truncate">{name}</span>
                            <span className="text-slate-500 font-mono">{count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recent Activity */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold">Recent Usage Activity</h2>
                  <button
                    type="button"
                    onClick={() => setTab("usage")}
                    className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                  >
                    View All Logs
                  </button>
                </div>
                {state.usageLogs.length === 0 ? (
                  <p className="text-xs text-slate-400 py-8 text-center">No activity logged yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {state.usageLogs.slice(0, 6).map((log) => (
                      <div key={log.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <div className="font-semibold truncate">{log.serviceName}</div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {log.action.toUpperCase()} {log.detail ? `· ${log.detail}` : ""} · IP: {log.ip}
                          </div>
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= TOP-UP REQUESTS ================= */}
        {tab === "topups" && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">UPI Wallet Top-Up Requests</h2>
                <p className="text-xs text-slate-500">
                  Match the 12-digit UTR in your UPI app ({state.upi?.upiId}) and click Approve to credit the user&apos;s wallet immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={fetchState}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh Requests
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search user name, mobile, or 12-digit UTR..."
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
              {["ALL", "PENDING", "APPROVED", "REJECTED"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setTopupFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    topupFilter === st
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="text-left text-[11px] font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2.5 pr-3">User</th>
                    <th className="py-2.5 pr-3">Amount</th>
                    <th className="py-2.5 pr-3">Payment Proof / UTR</th>
                    <th className="py-2.5 pr-3">Submitted At</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTopups.map((req) => (
                    <tr key={req.id}>
                      <td className="py-3 pr-3">
                        <div className="font-bold">{req.userName}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{req.userPhone}</div>
                      </td>
                      <td className="py-3 pr-3 font-extrabold text-sm text-emerald-600">
                        ₹{req.amount}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          {req.screenshot && (
                            <button
                              type="button"
                              onClick={() =>
                                setProofModal({
                                  image: req.screenshot!,
                                  title: `₹${req.amount} — ${req.userName} (${req.userPhone})`,
                                  subtitle: req.utr ? `UTR: ${req.utr}` : `Request ID: ${req.id}`,
                                })
                              }
                              className="group relative shrink-0 cursor-pointer"
                              title="Click to view full payment screenshot"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={req.screenshot}
                                alt="Payment proof"
                                className="w-11 h-11 rounded-lg object-cover border border-emerald-300 shadow-xs group-hover:scale-105 transition"
                              />
                            </button>
                          )}
                          <div>
                            {req.utr ? (
                              <div className="font-mono font-bold text-slate-800 dark:text-slate-200">
                                {req.utr}
                              </div>
                            ) : (
                              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                Screenshot Proof
                              </div>
                            )}
                            {req.screenshot && (
                              <button
                                type="button"
                                onClick={() =>
                                  setProofModal({
                                    image: req.screenshot!,
                                    title: `₹${req.amount} — ${req.userName} (${req.userPhone})`,
                                    subtitle: req.utr ? `UTR: ${req.utr}` : `Request ID: ${req.id}`,
                                  })
                                }
                                className="text-[10px] text-sky-600 hover:underline font-semibold cursor-pointer"
                              >
                                View Full Screenshot
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-slate-400 whitespace-nowrap">
                        {new Date(req.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            req.status === "APPROVED"
                              ? "bg-emerald-100 text-emerald-700"
                              : req.status === "REJECTED"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {req.status === "PENDING" ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() =>
                                patchState(
                                  { approveTopup: { id: req.id } },
                                  `Approved ₹${req.amount} for ${req.userName}!`
                                )
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer disabled:opacity-60"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() =>
                                patchState(
                                  { rejectTopup: { id: req.id } },
                                  `Rejected top-up request (${req.utr})`
                                )
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 text-[11px] font-bold cursor-pointer disabled:opacity-60"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            {req.processedAt
                              ? new Date(req.processedAt).toLocaleTimeString()
                              : "Processed"}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredTopups.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-xs text-slate-400">
                        No UPI top-up requests yet. When users scan your QR code and submit their UTR on /wallet, requests appear here.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= USERS & WALLETS ================= */}
        {tab === "users" && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold">Registered Users &amp; Wallet Balances</h2>
                  <p className="text-xs text-slate-500">
                    Manually credit/debit any user wallet or block suspicious accounts.
                  </p>
                </div>
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search name, phone, or email..."
                  className="w-full sm:w-64 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                />
              </div>

              {adjustTarget && (
                <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      Adjust Wallet: {adjustTarget.name} ({adjustTarget.phone}) — Current Balance: ₹{adjustTarget.balance}
                    </div>
                    <button
                      type="button"
                      onClick={() => setAdjustTarget(null)}
                      className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">Action</label>
                      <select
                        value={adjustForm.type}
                        onChange={(e) =>
                          setAdjustForm({ ...adjustForm, type: e.target.value as "CREDIT" | "DEBIT" })
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      >
                        <option value="CREDIT">+ Credit (Add Money)</option>
                        <option value="DEBIT">- Debit (Deduct Money)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">Amount (₹)</label>
                      <input
                        type="number"
                        min={1}
                        value={adjustForm.amount}
                        onChange={(e) => setAdjustForm({ ...adjustForm, amount: Number(e.target.value) })}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">Reason / Note</label>
                      <input
                        value={adjustForm.note}
                        onChange={(e) => setAdjustForm({ ...adjustForm, note: e.target.value })}
                        placeholder="e.g. WhatsApp UPI bonus"
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={async () => {
                        const ok = await patchState(
                          {
                            adjustWallet: {
                              userId: adjustTarget.id,
                              type: adjustForm.type,
                              amount: adjustForm.amount,
                              note: adjustForm.note,
                            },
                          },
                          `Wallet ${adjustForm.type === "CREDIT" ? "credited" : "debited"} ₹${adjustForm.amount}!`
                        );
                        if (ok) {
                          setAdjustTarget(null);
                          setAdjustForm({ type: "CREDIT", amount: 100, note: "" });
                        }
                      }}
                      className="py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Apply Adjustment
                    </button>
                  </div>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="text-left text-[11px] font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <th className="py-2.5 pr-3">Name</th>
                      <th className="py-2.5 pr-3">Mobile / Email</th>
                      <th className="py-2.5 pr-3">Wallet Balance</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5 pr-3">Registered</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 pr-3 font-bold">{u.name}</td>
                        <td className="py-3 pr-3">
                          <div className="font-mono">{u.phone}</div>
                          {u.email && <div className="text-[11px] text-slate-400">{u.email}</div>}
                        </td>
                        <td className="py-3 pr-3 font-extrabold text-sm text-emerald-600">
                          ₹{u.balance}
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              u.status === "ACTIVE"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 pr-3 text-slate-400 whitespace-nowrap">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setAdjustTarget(u)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 hover:text-emerald-700 text-[11px] font-semibold cursor-pointer"
                            >
                              <Wallet className="w-3 h-3" /> Credit / Debit
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() =>
                                patchState(
                                  { toggleUserStatus: { userId: u.id } },
                                  `${u.name} is now ${u.status === "ACTIVE" ? "BLOCKED" : "ACTIVE"}`
                                )
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                                u.status === "ACTIVE"
                                  ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                                  : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              }`}
                            >
                              <Ban className="w-3 h-3" /> {u.status === "ACTIVE" ? "Block" : "Unblock"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-xs text-slate-400">
                          No registered users yet. Users can sign up at /register.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Global Wallet Passbook */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h3 className="text-sm font-bold">Recent Wallet Passbook Entries (All Users)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="text-left text-[11px] font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <th className="py-2 pr-3">Time</th>
                      <th className="py-2 pr-3">User</th>
                      <th className="py-2 pr-3">Purpose</th>
                      <th className="py-2 pr-3">Amount</th>
                      <th className="py-2">Balance After</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(state.walletTxns || []).slice(0, 30).map((tx) => (
                      <tr key={tx.id}>
                        <td className="py-2 pr-3 text-slate-400 whitespace-nowrap">
                          {new Date(tx.createdAt).toLocaleString()}
                        </td>
                        <td className="py-2 pr-3 font-semibold">
                          {tx.userName} <span className="text-slate-400 font-mono">({tx.userPhone})</span>
                        </td>
                        <td className="py-2 pr-3 text-slate-600 dark:text-slate-300">{tx.purpose}</td>
                        <td
                          className={`py-2 pr-3 font-bold ${
                            tx.type === "CREDIT" ? "text-emerald-600" : "text-rose-600"
                          }`}
                        >
                          {tx.type === "CREDIT" ? "+" : "-"}₹{tx.amount}
                        </td>
                        <td className="py-2 font-mono text-slate-500">₹{tx.balanceAfter}</td>
                      </tr>
                    ))}
                    {(state.walletTxns || []).length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                          No wallet transactions recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= SERVICES & PRICING ================= */}
        {tab === "services" && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">Services &amp; Per-Use Pricing Control</h2>
                <p className="text-xs text-slate-500">
                  Enable/disable services live on the public portal and configure ₹ rate per generation.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => patchState({ services: state.services }, "Services & pricing saved!")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Save Changes
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="text-left text-[11px] font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2.5 pr-3">Service</th>
                    <th className="py-2.5 pr-3">Category</th>
                    <th className="py-2.5 pr-3">Status (Live / Off)</th>
                    <th className="py-2.5 pr-3">Rate (₹ / Use)</th>
                    <th className="py-2.5">Payment Gate (Ready)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.services.map((svc, idx) => (
                    <tr key={svc.id}>
                      <td className="py-3 pr-3 font-bold">{svc.name}</td>
                      <td className="py-3 pr-3 uppercase text-[10px] font-semibold text-slate-500">
                        {svc.category}
                      </td>
                      <td className="py-3 pr-3">
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...state.services];
                            next[idx] = { ...svc, enabled: !svc.enabled };
                            setState({ ...state, services: next });
                          }}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                            svc.enabled
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                          }`}
                        >
                          {svc.enabled ? "LIVE" : "DISABLED"}
                        </button>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="inline-flex items-center gap-1">
                          <span className="text-slate-400">₹</span>
                          <input
                            type="number"
                            min={0}
                            value={svc.price}
                            onChange={(e) => {
                              const next = [...state.services];
                              next[idx] = { ...svc, price: Math.max(0, Number(e.target.value) || 0) };
                              setState({ ...state, services: next });
                            }}
                            className="w-20 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
                          />
                        </div>
                      </td>
                      <td className="py-3">
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={svc.paymentRequired}
                            onChange={(e) => {
                              const next = [...state.services];
                              next[idx] = { ...svc, paymentRequired: e.target.checked };
                              setState({ ...state, services: next });
                            }}
                            className="accent-emerald-600 w-4 h-4"
                          />
                          <span className="text-[11px] text-slate-500">
                            {svc.paymentRequired ? "Paid per use" : "Open"}
                          </span>
                        </label>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= BANNERS & NOTICES ================= */}
        {tab === "banners" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Announcement Banner */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold">Top Announcement Banner</h2>
                  <p className="text-[11px] text-slate-500">
                    Displays live at the top of every public portal page.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.banner.enabled}
                    onChange={(e) =>
                      setState({ ...state, banner: { ...state.banner, enabled: e.target.checked } })
                    }
                    className="accent-emerald-600 w-4 h-4"
                  />
                  {state.banner.enabled ? "ON" : "OFF"}
                </label>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Banner Style
                  </label>
                  <select
                    value={state.banner.type}
                    onChange={(e) =>
                      setState({
                        ...state,
                        banner: { ...state.banner, type: e.target.value as BannerConfig["type"] },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                  >
                    <option value="info">Info (Blue/Teal)</option>
                    <option value="success">Success (Emerald Green)</option>
                    <option value="warning">Warning / Alert (Amber)</option>
                    <option value="promo">Promo / Offer (Purple/Indigo)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Banner Message
                  </label>
                  <textarea
                    rows={2}
                    value={state.banner.text}
                    onChange={(e) =>
                      setState({ ...state, banner: { ...state.banner, text: e.target.value } })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Button / Link Text (Optional)
                    </label>
                    <input
                      value={state.banner.linkText}
                      onChange={(e) =>
                        setState({ ...state, banner: { ...state.banner, linkText: e.target.value } })
                      }
                      placeholder="e.g. Try Now"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Link URL (Optional)
                    </label>
                    <input
                      value={state.banner.linkUrl}
                      onChange={(e) =>
                        setState({ ...state, banner: { ...state.banner, linkUrl: e.target.value } })
                      }
                      placeholder="/tools/farmer-id"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => patchState({ banner: state.banner }, "Announcement banner updated!")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Publish Banner
                </button>
              </div>
            </div>

            {/* Popup Notice + Maintenance Mode */}
            <div className="space-y-6">
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold">Public Popup Notification</h2>
                    <p className="text-[11px] text-slate-500">
                      Shows a dismissible modal alert when visitors open the portal.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={state.popup.enabled}
                      onChange={(e) =>
                        setState({ ...state, popup: { ...state.popup, enabled: e.target.checked } })
                      }
                      className="accent-emerald-600 w-4 h-4"
                    />
                    {state.popup.enabled ? "ON" : "OFF"}
                  </label>
                </div>

                <input
                  value={state.popup.title}
                  onChange={(e) =>
                    setState({ ...state, popup: { ...state.popup, title: e.target.value } })
                  }
                  placeholder="Notice Title"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
                />
                <textarea
                  rows={2}
                  value={state.popup.message}
                  onChange={(e) =>
                    setState({ ...state, popup: { ...state.popup, message: e.target.value } })
                  }
                  placeholder="Notice details..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => patchState({ popup: state.popup }, "Popup notice updated!")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Popup Notice
                </button>
              </div>

              <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-300/80 dark:border-amber-800 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <h2 className="text-sm font-bold text-amber-950 dark:text-amber-200">
                      Maintenance Mode
                    </h2>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={state.site.maintenanceMode}
                      onChange={(e) =>
                        setState({
                          ...state,
                          site: { ...state.site, maintenanceMode: e.target.checked },
                        })
                      }
                      className="accent-amber-600 w-4 h-4"
                    />
                    {state.site.maintenanceMode ? "ACTIVE" : "OFF"}
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={state.site.maintenanceMessage}
                  onChange={(e) =>
                    setState({
                      ...state,
                      site: { ...state.site, maintenanceMessage: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-950 text-xs"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => patchState({ site: state.site }, "Maintenance settings updated!")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Maintenance Setting
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= PAYMENTS ================= */}
        {tab === "payments" && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold">Payments &amp; Transactions Ledger</h2>
                  <p className="text-xs text-slate-500">
                    All gateway &amp; manual payments appear here with CSV export.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddPay((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Record Payment
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        `SevaCraft_Payments_${new Date().toISOString().slice(0, 10)}.csv`,
                        ["Order ID", "Payment ID", "Service", "Amount", "Status", "Gateway", "Customer", "Date"],
                        filteredPayments.map((p) => [
                          p.orderId,
                          p.paymentId,
                          p.serviceName,
                          p.amount,
                          p.status,
                          p.gateway,
                          p.customerRef,
                          p.createdAt,
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                </div>
              </div>

              {showAddPay && (
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Service</label>
                    <select
                      value={newPay.serviceId}
                      onChange={(e) => {
                        const svc = state.services.find((s) => s.id === e.target.value);
                        setNewPay({ ...newPay, serviceId: e.target.value, amount: svc?.price ?? 20 });
                      }}
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    >
                      {state.services.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Amount (₹)</label>
                    <input
                      type="number"
                      value={newPay.amount}
                      onChange={(e) => setNewPay({ ...newPay, amount: Number(e.target.value) })}
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Status</label>
                    <select
                      value={newPay.status}
                      onChange={(e) => setNewPay({ ...newPay, status: e.target.value as PaymentRecord["status"] })}
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    >
                      <option value="PAID">PAID</option>
                      <option value="PENDING">PENDING</option>
                      <option value="FAILED">FAILED</option>
                      <option value="REFUNDED">REFUNDED</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Customer / Ref</label>
                    <input
                      value={newPay.customerRef}
                      onChange={(e) => setNewPay({ ...newPay, customerRef: e.target.value })}
                      placeholder="Phone or Name"
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const svc = state.services.find((s) => s.id === newPay.serviceId);
                      const ok = await patchState(
                        {
                          addPayment: {
                            ...newPay,
                            serviceName: svc?.name || newPay.serviceId,
                          },
                        },
                        "Payment recorded!"
                      );
                      if (ok) setShowAddPay(false);
                    }}
                    className="py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Save Entry
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search order ID, payment ID, customer..."
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                />
                {["ALL", "PAID", "PENDING", "FAILED", "REFUNDED"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setPayFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      payFilter === st
                        ? "bg-emerald-600 text-white"
                        : "border border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="text-left text-[11px] font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <th className="py-2 pr-3">Order / Txn ID</th>
                      <th className="py-2 pr-3">Service</th>
                      <th className="py-2 pr-3">Amount</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">Gateway / Customer</th>
                      <th className="py-2">Date &amp; Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredPayments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 pr-3 font-mono text-[11px]">
                          <div className="font-bold">{p.orderId}</div>
                          <div className="text-slate-400">{p.paymentId}</div>
                        </td>
                        <td className="py-2.5 pr-3 font-semibold">{p.serviceName}</td>
                        <td className="py-2.5 pr-3 font-bold text-emerald-600">₹{p.amount}</td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.status === "PAID"
                                ? "bg-emerald-100 text-emerald-700"
                                : p.status === "FAILED"
                                  ? "bg-rose-100 text-rose-700"
                                  : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-slate-500">
                          {p.gateway} · {p.customerRef}
                        </td>
                        <td className="py-2.5 text-slate-400">
                          {new Date(p.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {filteredPayments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-xs text-slate-400">
                          No payment records yet. Once payment gateway is connected (or you record an entry above), all transactions will appear here.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= USAGE & LOGS ================= */}
        {tab === "usage" && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">Live Portal Usage &amp; Generation Logs</h2>
                <p className="text-xs text-slate-500">
                  Tracks every Print, A4 PDF, PNG download, PDF slip parse &amp; live lookup across visitors.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      `SevaCraft_Usage_Logs_${new Date().toISOString().slice(0, 10)}.csv`,
                      ["Timestamp", "Service", "Action", "Detail", "IP"],
                      filteredUsage.map((u) => [u.timestamp, u.serviceName, u.action, u.detail, u.ip])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
                {state.usageLogs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Clear all usage logs?")) {
                        patchState({ clearUsageLogs: true }, "Usage logs cleared.");
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear Logs
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search service, action, IP, detail..."
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
              <select
                value={usageFilter}
                onChange={(e) => setUsageFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              >
                <option value="ALL">All Services</option>
                {state.services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="text-left text-[11px] font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2 pr-3">Time</th>
                    <th className="py-2 pr-3">Service</th>
                    <th className="py-2 pr-3">Action</th>
                    <th className="py-2 pr-3">Detail</th>
                    <th className="py-2">Visitor IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUsage.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-3 text-slate-400 whitespace-nowrap">
                        {new Date(u.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold">{u.serviceName}</td>
                      <td className="py-2.5 pr-3">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800">
                          {u.action}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-500">{u.detail || "—"}</td>
                      <td className="py-2.5 font-mono text-[11px] text-slate-400">{u.ip}</td>
                    </tr>
                  ))}
                  {filteredUsage.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-xs text-slate-400">
                        No usage logs match your filter yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= SETTINGS & AUDIT ================= */}
        {tab === "settings" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              {/* UPI QR Payment Settings */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-emerald-600" /> Direct UPI QR Settings
                </h2>
                <p className="text-[11px] text-slate-500">
                  Used to generate dynamic UPI QR codes on the /wallet page. Money goes directly to your bank at 0% fee.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      UPI ID (VPA)
                    </label>
                    <input
                      value={state.upi?.upiId || ""}
                      onChange={(e) =>
                        setState({ ...state, upi: { ...state.upi, upiId: e.target.value } })
                      }
                      placeholder="jatinbansal1936@okicici"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Payee Display Name
                    </label>
                    <input
                      value={state.upi?.payeeName || ""}
                      onChange={(e) =>
                        setState({ ...state, upi: { ...state.upi, payeeName: e.target.value } })
                      }
                      placeholder="SevaCraft Studio"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Min Top-Up Amount (₹)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={state.upi?.minTopup ?? 10}
                      onChange={(e) =>
                        setState({
                          ...state,
                          upi: { ...state.upi, minTopup: Math.max(1, Number(e.target.value) || 10) },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Quick Amount Chips (comma separated)
                    </label>
                    <input
                      value={(state.upi?.quickAmounts || [100, 200, 300, 500, 1000]).join(", ")}
                      onChange={(e) => {
                        const nums = e.target.value
                          .split(",")
                          .map((v) => Math.round(Number(v.trim())))
                          .filter((n) => Number.isFinite(n) && n > 0);
                        setState({
                          ...state,
                          upi: { ...state.upi, quickAmounts: nums.length ? nums : [100, 200, 500] },
                        });
                      }}
                      placeholder="100, 200, 300, 500, 1000"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => patchState({ upi: state.upi }, "UPI QR settings saved!")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save UPI Settings
                </button>
              </div>

              {/* Support Contact Info */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h2 className="text-sm font-bold">Portal &amp; Support Settings</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Support Phone / WhatsApp
                    </label>
                    <input
                      value={state.site.supportPhone}
                      onChange={(e) =>
                        setState({ ...state, site: { ...state.site, supportPhone: e.target.value } })
                      }
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Support Email
                    </label>
                    <input
                      value={state.site.supportEmail}
                      onChange={(e) =>
                        setState({ ...state, site: { ...state.site, supportEmail: e.target.value } })
                      }
                      placeholder="support@sevacraft.in"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => patchState({ site: state.site }, "Support details saved!")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Settings
                </button>
              </div>

              {/* Change Admin Password */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-emerald-600" /> Change Admin Password
                </h2>
                <input
                  type="password"
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  placeholder="Current Password"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                />
                <input
                  type="password"
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  placeholder="New Password (min 6 chars)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    const ok = await patchState(
                      { changePassword: pwForm },
                      "Admin password updated!"
                    );
                    if (ok) setPwForm({ currentPassword: "", newPassword: "" });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </div>

            {/* Admin Audit Log */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h2 className="text-sm font-bold">Admin Activity Audit Trail</h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[420px] overflow-y-auto">
                {state.auditLogs.map((a: AuditLog) => (
                  <div key={a.id} className="py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-emerald-700 dark:text-emerald-400">
                        {a.action}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(a.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300 mt-0.5">{a.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
