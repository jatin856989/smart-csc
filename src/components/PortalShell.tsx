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
  Sparkles,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  Wallet,
  LogIn,
  LogOut,
  UserPlus,
  Loader2,
} from "lucide-react";
import { TOOLS_REGISTRY } from "@/lib/toolsRegistry";
import { LandingAuthGate } from "@/components/LandingAuthGate";

interface PublicConfig {
  site: {
    brandName: string;
    tagline: string;
    supportPhone: string;
    supportEmail: string;
    maintenanceMode: boolean;
    maintenanceMessage: string;
  };
  banner: {
    enabled: boolean;
    text: string;
    type: "info" | "success" | "warning" | "promo";
    linkText: string;
    linkUrl: string;
  };
  popup: {
    enabled: boolean;
    title: string;
    message: string;
  };
  services: {
    id: string;
    name: string;
    enabled: boolean;
    price: number;
    paymentRequired: boolean;
  }[];
}

const BANNER_STYLES: Record<string, string> = {
  info: "bg-sky-600 text-white",
  success: "bg-emerald-600 text-white",
  warning: "bg-amber-500 text-slate-950",
  promo: "bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white",
};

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
  const [pubConfig, setPubConfig] = useState<PublicConfig | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [popupDismissed, setPopupDismissed] = useState(false);
  const [user, setUser] = useState<{ name: string; phone: string; balance: number } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const isAdminRoute = pathname.startsWith("/admin");
  const isLegalRoute = pathname.startsWith("/legal");
  const isLoginRoute = pathname === "/login";
  const isRegisterRoute = pathname === "/register";

  useEffect(() => {
    if (isAdminRoute) return;
    fetch("/api/public-config", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cfg) setPubConfig(cfg);
      })
      .catch(() => {});
  }, [isAdminRoute, pathname]);

  useEffect(() => {
    if (isAdminRoute) return;
    const loadMe = () => {
      fetch("/api/auth/me", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((me) => {
          setUser(me?.authenticated && me?.user ? me.user : null);
        })
        .catch(() => {})
        .finally(() => setAuthChecked(true));
    };
    loadMe();
    window.addEventListener("sevacraft-wallet-updated", loadMe);
    return () => window.removeEventListener("sevacraft-wallet-updated", loadMe);
  }, [isAdminRoute, pathname]);

  const handleUserLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.dispatchEvent(new Event("sevacraft-wallet-updated"));
    router.push("/");
    router.refresh();
  };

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
          <NavLink
            href="/wallet"
            label="My Wallet & Add Money"
            Icon={Wallet}
            badge={user ? `₹${user.balance}` : undefined}
          />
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

  if (isAdminRoute) {
    return <>{children}</>;
  }

  if (pubConfig?.site?.maintenanceMode) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-slate-900 border border-slate-800 p-8 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold">{pubConfig.site.brandName || "SevaCraft Studio"}</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {pubConfig.site.maintenanceMessage || "Portal is under scheduled maintenance. Please check back shortly."}
          </p>
          {pubConfig.site.supportPhone && (
            <div className="text-xs text-emerald-400 font-semibold">
              Support: {pubConfig.site.supportPhone}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Public Legal pages stay cleanly readable without forcing login
  if (isLegalRoute && !user) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <header className="sticky top-0 z-30 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="text-sm font-extrabold">SevaCraft Studio</span>
            </Link>
            <Link
              href="/"
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              Register / Sign In
            </Link>
          </div>
        </header>
        <main className="flex-1 max-w-5xl w-full mx-auto p-4 lg:p-8">{children}</main>
      </div>
    );
  }

  // Wait briefly for auth check before rendering protected dashboard so it never flickers
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center gap-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
        <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
        Loading SevaCraft Studio...
      </div>
    );
  }

  // Logged-out visitor: show Landing + Register/Login screen first
  if (!user) {
    return (
      <LandingAuthGate
        initialMode={isLoginRoute ? "login" : "register"}
        dark={dark}
        onToggleTheme={toggleTheme}
        banner={pubConfig?.banner}
        onAuthenticated={(u) => {
          setUser(u);
          if (isLoginRoute || isRegisterRoute) {
            router.replace("/");
          }
        }}
      />
    );
  }

  const activeToolId = pathname.startsWith("/tools/") ? pathname.replace("/tools/", "").split("/")[0] : null;
  const activeServiceConfig = activeToolId
    ? pubConfig?.services?.find((s) => s.id === activeToolId)
    : null;
  const isCurrentServiceDisabled = activeServiceConfig && !activeServiceConfig.enabled;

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
        {/* Live Admin Announcement Banner */}
        {pubConfig?.banner?.enabled && !bannerDismissed && (
          <div
            className={`px-4 py-2 text-xs font-semibold flex items-center justify-center gap-3 no-print ${
              BANNER_STYLES[pubConfig.banner.type] || BANNER_STYLES.info
            }`}
          >
            <span className="text-center">{pubConfig.banner.text}</span>
            {pubConfig.banner.linkText && pubConfig.banner.linkUrl && (
              <Link
                href={pubConfig.banner.linkUrl}
                className="shrink-0 underline underline-offset-2 font-bold"
              >
                {pubConfig.banner.linkText} →
              </Link>
            )}
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              className="ml-1 opacity-80 hover:opacity-100 cursor-pointer"
              aria-label="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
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

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {user ? (
              <>
                <Link
                  href="/wallet"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"
                  title="Open Wallet & Add Money"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span>₹{user.balance}</span>
                  <span className="hidden sm:inline text-emerald-100 font-medium">· + Add</span>
                </Link>
                <button
                  type="button"
                  onClick={handleUserLogout}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition cursor-pointer"
                  title={`Sign out (${user.name})`}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login</span>
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </Link>
              </>
            )}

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

        <main className="flex-1 p-3 sm:p-4 lg:p-6 max-w-[1440px] w-full mx-auto min-w-0">
          {isCurrentServiceDisabled ? (
            <div className="max-w-lg mx-auto my-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
              <div className="text-base font-bold text-slate-900 dark:text-white">
                {activeServiceConfig?.name} is Temporarily Unavailable
              </div>
              <p className="text-xs text-slate-500">
                This service has been paused by the administrator. Please try another studio or check back later.
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
              >
                Back to Dashboard
              </Link>
            </div>
          ) : (
            children
          )}
        </main>

        {/* Clean Compliance Footer (Required for Razorpay KYC) */}
        <footer className="border-t border-slate-200/80 dark:border-slate-800 px-4 lg:px-6 py-4 text-[11px] text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2 no-print">
          <span>© {new Date().getFullYear()} SevaCraft Studio. All rights reserved.</span>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link href="/legal/about" className="hover:text-emerald-600">About</Link>
            <Link href="/legal/contact" className="hover:text-emerald-600">Contact</Link>
            <Link href="/legal/privacy" className="hover:text-emerald-600">Privacy Policy</Link>
            <Link href="/legal/terms" className="hover:text-emerald-600">Terms</Link>
            <Link href="/legal/refund" className="hover:text-emerald-600">Refund Policy</Link>
          </div>
        </footer>
      </div>

      {/* Live Admin Popup Notice */}
      {pubConfig?.popup?.enabled && !popupDismissed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 no-print">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {pubConfig.popup.title || "Notice"}
              </h3>
              <button
                type="button"
                onClick={() => setPopupDismissed(true)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {pubConfig.popup.message}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setPopupDismissed(true)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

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
