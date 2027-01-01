"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Sprout,
  CreditCard,
  IdCard,
  Vote,
  Briefcase,
  Layers,
  Camera,
  SearchCode,
  History,
  Sparkles,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { TOOLS_REGISTRY } from "@/lib/toolsRegistry";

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

export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("sevacraft_theme") || localStorage.getItem("smartcsc_theme");
    if (saved === "dark") {
      setDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("sevacraft_theme", next ? "dark" : "light");
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOOLS_REGISTRY;
    return TOOLS_REGISTRY.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.includes(q))
    );
  }, [query]);

  const cardTools = TOOLS_REGISTRY.filter((t) => t.group === "cards");
  const utilTools = TOOLS_REGISTRY.filter((t) => t.group === "utilities");

  const NavLink = ({
    href,
    label,
    Icon,
    badge,
  }: {
    href: string;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }) => {
    const active = pathname === href;
    return (
      <Link
        href={href}
        onClick={() => setMobileOpen(false)}
        className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
          active
            ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/20"
            : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
        }`}
      >
        <span className="flex items-center gap-2.5 truncate">
          <Icon className="w-4 h-4 shrink-0" />
          <span className="truncate">{label}</span>
        </span>
        {badge && (
          <span
            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
              active
                ? "bg-white/20 text-white"
                : badge === "FLAGSHIP"
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                  : badge === "PHASE 2"
                    ? "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {badge}
          </span>
        )}
      </Link>
    );
  };

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 h-16 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-white leading-none">
              SevaCraft Studio
            </div>
            <div className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 mt-0.5">
              Digital Card &amp; VLE Suite
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3.5">
        <div className="space-y-0.5">
          <NavLink href="/" label="Dashboard" Icon={LayoutDashboard} />
          <NavLink href="/history" label="Saved Cards Vault" Icon={History} />
        </div>

        <div>
          <div className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Card Studios
          </div>
          <div className="space-y-0.5">
            {cardTools.map((tool) => (
              <NavLink
                key={tool.id}
                href={tool.href}
                label={tool.shortName}
                Icon={ICON_MAP[tool.id] || CreditCard}
                badge={tool.badge === "FLAGSHIP" ? "FLAGSHIP" : undefined}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Print &amp; Utilities
          </div>
          <div className="space-y-0.5">
            {utilTools.map((tool) => (
              <NavLink
                key={tool.id}
                href={tool.href}
                label={tool.shortName}
                Icon={ICON_MAP[tool.id] || Layers}
                badge={tool.badge === "LIVE API" ? "LIVE" : undefined}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Upcoming Suite
          </div>
          <div className="space-y-0.5">
            <NavLink href="/auto-fetch" label="Auto-Fetch KYC Hub" Icon={Sparkles} badge="PHASE 2" />
          </div>
        </div>
      </div>

      <div className="p-2.5 border-t border-slate-200/80 dark:border-slate-800">
        <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 border border-emerald-200/70 dark:border-emerald-900/60 p-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
              CR80 Print Studio
            </span>
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-[10.5px] text-emerald-700/80 dark:text-emerald-400/80 mt-0.5 leading-snug">
            300+ DPI card rendering · Exact 85.6×54mm PVC &amp; A4 PDF output.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Fixed Sidebar (never scrolls with page) */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 no-print">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-3 no-print">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden shrink-0 p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 flex-1 sm:flex-none sm:w-80 min-w-0 px-3 sm:px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-xs text-slate-500 dark:text-slate-400 hover:border-emerald-400 transition cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Search tools, cards, IFSC...</span>
              <kbd className="ml-auto hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/tools/farmer-id"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition"
            >
              <Sprout className="w-3.5 h-3.5" />
              New Farmer Card
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Toggle Light/Dark Mode"
            >
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-4 lg:p-6 max-w-[1440px] w-full mx-auto min-w-0">{children}</main>
      </div>

      {/* Global Command Search Modal (Ctrl+K) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] bg-slate-950/60 backdrop-blur-xs p-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a card or tool name (e.g., Farmer, PAN, Aadhaar, IFSC)..."
                className="flex-1 bg-transparent text-sm outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filteredTools.map((tool) => {
                const Icon = ICON_MAP[tool.id] || CreditCard;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setQuery("");
                      router.push(tool.href);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {tool.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {tool.description}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
              {!filteredTools.length && (
                <div className="py-8 text-center text-xs text-slate-400">
                  No matching tools found for &ldquo;{query}&rdquo;
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
