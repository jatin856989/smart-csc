"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { History, Download, Upload, Trash2, ExternalLink, Search } from "lucide-react";
import {
  deleteCardRecord,
  exportHistoryJson,
  getSavedCards,
  importHistoryJson,
} from "@/lib/storage";
import { CardCategory, SavedCardRecord } from "@/lib/types";

const CATEGORY_LINKS: Record<CardCategory, string> = {
  farmer: "/tools/farmer-id",
  aadhaar: "/tools/aadhaar-card",
  pan: "/tools/pan-card",
  voter: "/tools/voter-card",
  eshram: "/tools/eshram-card",
};

export default function HistoryPage() {
  const [cards, setCards] = useState<SavedCardRecord[]>([]);
  const [filter, setFilter] = useState<CardCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setCards(getSavedCards());
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cards.filter((c) => {
      if (filter !== "all" && c.category !== filter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.identifier.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q)
      );
    });
  }, [cards, filter, search]);

  const handleBackup = () => {
    const json = exportHistoryJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SevaCraft_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const res = importHistoryJson(String(reader.result || ""));
        setCards(getSavedCards());
        setNotice(`Restored ${res.added} new card(s). Total saved: ${res.total}.`);
      } catch (err) {
        setNotice(err instanceof Error ? err.message : "Invalid backup JSON file.");
      }
    };
    reader.readAsText(f);
    e.target.value = "";
  };

  const handleDelete = (id: string) => {
    setCards(deleteCardRecord(id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <History className="w-3 h-3" /> LOCAL VAULT
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            Saved Cards History &amp; Backup
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Reload any previously generated card without re-typing. Stored safely in your browser with JSON export/import.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Backup JSON
          </button>
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shadow-sm">
            <Upload className="w-3.5 h-3.5" /> Restore JSON
            <input type="file" accept="application/json" onChange={handleRestore} className="hidden" />
          </label>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl px-4 py-2.5 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-800 dark:text-emerald-200">
          {notice}
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, Farmer ID, PAN, EPIC..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", "farmer", "aadhaar", "pan", "voter", "eshram"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase cursor-pointer ${
                filter === cat
                  ? "bg-emerald-600 text-white"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Cards List */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400">
            No saved cards found. Generate a card and click &ldquo;Save to History&rdquo; to store it here.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((card) => (
              <div key={card.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      {card.category}
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {card.title}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    ID: <span className="font-mono font-semibold">{card.identifier}</span> · {card.subtitle} ·{" "}
                    {new Date(card.updatedAt).toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`${CATEGORY_LINKS[card.category]}?load=${card.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-100"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Open in Studio
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(card.id)}
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
