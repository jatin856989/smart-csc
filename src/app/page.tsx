"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sprout,
  IdCard,
  CreditCard,
  Vote,
  Briefcase,
  Layers,
  Camera,
  SearchCode,
  Sparkles,
  ArrowRight,
  Pin,
  History,
  CheckCircle2,
  Printer,
  Shield,
  Zap,
} from "lucide-react";
import { TOOLS_REGISTRY, ToolItem } from "@/lib/toolsRegistry";
import { getPinnedTools, getSavedCards, togglePinnedTool } from "@/lib/storage";
import { SavedCardRecord } from "@/lib/types";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "farmer-id": Sprout,
  "aadhaar-card": IdCard,
  "pan-card": CreditCard,
  "voter-card": Vote,
  "eshram-card": Briefcase,
  "pvc-sheet": Layers,
  "passport-photo": Camera,
  lookups: SearchCode,
  "auto-fetch": Sparkles,
};

const ACCENT_MAP: Record<string, string> = {
  emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-900",
  orange: "bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400 border-orange-200/70 dark:border-orange-900",
  sky: "bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400 border-sky-200/70 dark:border-sky-900",
  indigo: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 border-indigo-200/70 dark:border-indigo-900",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border-amber-200/70 dark:border-amber-900",
  violet: "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400 border-violet-200/70 dark:border-violet-900",
  rose: "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 border-rose-200/70 dark:border-rose-900",
  teal: "bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400 border-teal-200/70 dark:border-teal-900",
  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700",
};

export default function DashboardPage() {
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [recentCards, setRecentCards] = useState<SavedCardRecord[]>([]);

  useEffect(() => {
    setPinnedIds(getPinnedTools());
    setRecentCards(getSavedCards().slice(0, 5));
  }, []);

  const handleTogglePin = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setPinnedIds(togglePinnedTool(id));
  };

  const pinnedTools = TOOLS_REGISTRY.filter((t) => pinnedIds.includes(t.id));
  const cardMakers = TOOLS_REGISTRY.filter((t) => t.group === "cards");
  const utilities = TOOLS_REGISTRY.filter((t) => t.group === "utilities");

  const renderToolCard = (tool: ToolItem) => {
    const Icon = ICON_MAP[tool.id] || CreditCard;
    const accent = ACCENT_MAP[tool.accent] || ACCENT_MAP.emerald;
    const isPinned = pinnedIds.includes(tool.id);

    return (
      <Link
        key={tool.id}
        href={tool.href}
        className="group relative flex flex-col justify-between rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 hover:border-emerald-400/80 dark:hover:border-emerald-600 hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-200"
      >
        <div>
          <div className="flex items-start justify-between gap-2 mb-3.5">
            <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${accent}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5">
              {tool.badge && (
                <span
                  className={`text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-full ${
                    tool.badge === "FLAGSHIP"
                      ? "bg-emerald-600 text-white"
                      : tool.badge === "LIVE API"
                        ? "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {tool.badge}
                </span>
              )}
              <button
                type="button"
                onClick={(e) => handleTogglePin(e, tool.id)}
                title={isPinned ? "Unpin from Quick Access" : "Pin to Quick Access"}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  isPinned
                    ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60"
                    : "text-slate-300 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-300"
                }`}
              >
                <Pin className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
            {tool.name}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            {tool.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <span>Open Studio</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </div>
      </Link>
    );
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-24 w-64 h-64 rounded-full bg-teal-400/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-emerald-200 text-xs font-medium mb-4">
              <CheckCircle2 className="w-3.5 h-3.5" />
              100% Free Local Edition · Exact CR80 (85.6 × 54 mm) PVC Print Quality
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              Welcome to SevaCraft Studio
            </h1>
            <p className="text-sm text-emerald-100/85 mt-2.5 leading-relaxed">
              Generate crisp Farmer ID (AgriStack &amp; Mera Kisan), Aadhaar, PAN, Voter, and e-Shram PVC cards with live preview, PDF slip auto-fill, photo cropping, and instant A4 print-ready export — completely free in your browser.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-5">
              <Link
                href="/tools/farmer-id"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-lg shadow-emerald-500/25 transition"
              >
                <Sprout className="w-4 h-4" />
                Create Farmer ID Card
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/tools/pvc-sheet"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition"
              >
                <Layers className="w-4 h-4" />
                PVC Multi-Card Sheet
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 shrink-0 w-full lg:w-auto">
            <div className="rounded-2xl bg-white/10 border border-white/10 p-3 sm:p-4 backdrop-blur-xs">
              <Printer className="w-4 h-4 text-emerald-300 mb-1.5 sm:mb-2" />
              <div className="text-lg sm:text-xl font-bold">5</div>
              <div className="text-[10px] sm:text-[11px] text-emerald-100/75">Card Studios</div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/10 p-3 sm:p-4 backdrop-blur-xs">
              <Zap className="w-4 h-4 text-amber-300 mb-1.5 sm:mb-2" />
              <div className="text-lg sm:text-xl font-bold">{recentCards.length}</div>
              <div className="text-[10px] sm:text-[11px] text-emerald-100/75">Saved Locally</div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/10 p-3 sm:p-4 backdrop-blur-xs">
              <Shield className="w-4 h-4 text-teal-300 mb-1.5 sm:mb-2" />
              <div className="text-lg sm:text-xl font-bold">₹0</div>
              <div className="text-[10px] sm:text-[11px] text-emerald-100/75">Free Forever</div>
            </div>
          </div>
        </div>
      </section>

      {/* Pinned Quick Access */}
      {pinnedTools.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Pin className="w-4 h-4 text-emerald-600" />
              Pinned Quick Access
            </h2>
            <span className="text-xs text-slate-400">Click the pin icon on any tool to customize</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {pinnedTools.map(renderToolCard)}
          </div>
        </section>
      )}

      {/* Manual Card Makers */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Manual ID &amp; Smart Card Makers
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter details manually (or upload PDF slip for Farmer ID) · Live CR80 Front &amp; Back preview
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cardMakers.map(renderToolCard)}
        </div>
      </section>

      {/* Free Print & Live Utilities */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Free Print &amp; Lookup Utilities
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Everyday VLE shop tools — ready to use with zero login
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {utilities.map(renderToolCard)}
        </div>
      </section>

      {/* Recent Saved Cards + Phase 2 Teaser */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-600" />
              Recently Saved Cards
            </h3>
            <Link
              href="/history"
              className="text-xs font-semibold text-emerald-600 hover:underline flex items-center gap-1"
            >
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentCards.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-8 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No cards saved yet. Create a Farmer ID, PAN, or Aadhaar card and click &ldquo;Save to History&rdquo; to see it here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentCards.map((rec) => (
                <div key={rec.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {rec.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {rec.category.toUpperCase()} · {rec.identifier} · {rec.subtitle}
                    </div>
                  </div>
                  <Link
                    href={`/tools/${rec.category === "farmer" ? "farmer-id" : `${rec.category}-card`}?load=${rec.id}`}
                    className="shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300 transition"
                  >
                    Open
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-5 flex flex-col justify-between border border-slate-700/60">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-300 text-[10px] font-bold tracking-wide">
              <Sparkles className="w-3 h-3" />
              PHASE 2 ROADMAP
            </span>
            <h3 className="text-base font-bold mt-3">Auto-Fetch KYC &amp; Wallet Hub</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Ready for Phase 2: plug in QuickeKYC, Surepass, or Sandbox APIs to auto-fetch AgriStack, PAN, Voter, Driving Licence, Vehicle RC, Ration &amp; GST with retailer wallets.
            </p>
          </div>
          <Link
            href="/auto-fetch"
            className="mt-5 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold transition"
          >
            Preview Phase 2 Architecture
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
