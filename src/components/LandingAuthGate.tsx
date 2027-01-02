"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Sprout,
  IdCard,
  CreditCard,
  Layers,
  Camera,
  SearchCode,
  UserPlus,
  LogIn,
  Loader2,
  CheckCircle2,
  QrCode,
  Printer,
  Sun,
  Moon,
  ArrowRight,
  Lock,
} from "lucide-react";

interface AuthenticatedUser {
  name: string;
  phone: string;
  balance: number;
}

interface LandingAuthGateProps {
  initialMode?: "register" | "login";
  dark: boolean;
  onToggleTheme: () => void;
  banner?: {
    enabled: boolean;
    text: string;
    type: "info" | "success" | "warning" | "promo";
  };
  onAuthenticated: (user: AuthenticatedUser) => void;
}

const FEATURES = [
  {
    icon: Sprout,
    title: "Farmer ID (AgriStack)",
    desc: "Official State Registry card with PDF slip auto-fill, photo crop & land table.",
    color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400",
  },
  {
    icon: IdCard,
    title: "Aadhaar & Voter PVC",
    desc: "Bilingual CR80 front & back cards with masking toggle & crisp QR code.",
    color: "text-orange-600 bg-orange-50 dark:bg-orange-950/60 dark:text-orange-400",
  },
  {
    icon: CreditCard,
    title: "PAN & e-Shram Cards",
    desc: "NSDL/UTIITSL PAN & e-Shram UAN cards with photo & signature upload.",
    color: "text-sky-600 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-400",
  },
  {
    icon: Layers,
    title: "PVC Multi-Card Sheet",
    desc: "Arrange up to 5 front/back PVC cards on 1 A4 sheet with exact cut marks.",
    color: "text-violet-600 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-400",
  },
  {
    icon: Camera,
    title: "Passport Photo Sheet",
    desc: "Instant 4×6 or A4 passport photo sheets with custom sizing & border.",
    color: "text-rose-600 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-400",
  },
  {
    icon: SearchCode,
    title: "Live IFSC & Pincode",
    desc: "Instant RBI IFSC bank branch & India Post PIN directory lookups.",
    color: "text-teal-600 bg-teal-50 dark:bg-teal-950/60 dark:text-teal-400",
  },
];

export function LandingAuthGate({
  initialMode = "register",
  dark,
  onToggleTheme,
  banner,
  onAuthenticated,
}: LandingAuthGateProps) {
  const [mode, setMode] = useState<"register" | "login">(initialMode);

  // Register state
  const [name, setName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [email, setEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);

  // Login state
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!agreedTerms) {
      setError("Please accept the Terms & Genuine-Use Declaration to continue.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: regPhone,
          email,
          password: regPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Registration failed.");
        return;
      }
      window.dispatchEvent(new Event("sevacraft-wallet-updated"));
      onAuthenticated(json.user);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: loginPhone,
          password: loginPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Invalid mobile number or password.");
        return;
      }
      window.dispatchEvent(new Event("sevacraft-wallet-updated"));
      onAuthenticated(json.user);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Live Admin Banner */}
      {banner?.enabled && (
        <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-semibold text-center">
          {banner.text}
        </div>
      )}

      {/* Top Public Header */}
      <header className="sticky top-0 z-30 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight leading-none">
                SevaCraft Studio
              </div>
              <div className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 mt-0.5">
                Digital Card &amp; VLE Print Suite
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMode(mode === "register" ? "login" : "register");
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-400 text-xs font-bold cursor-pointer transition"
            >
              {mode === "register" ? (
                <>
                  <LogIn className="w-3.5 h-3.5 text-emerald-600" /> Sign In
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5 text-emerald-600" /> Register
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Hero + Register/Login */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT: About SevaCraft Studio */}
          <div className="lg:col-span-7 space-y-7 order-2 lg:order-1">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Exact CR80 (85.6 × 54 mm) · 300 DPI PVC Print Studio
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
                All-in-One Digital Card &amp;{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
                  VLE Print Portal
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Create print-ready AgriStack Farmer ID, Aadhaar PVC, PAN, Voter ID, and e-Shram cards with instant PDF slip auto-fill, photo cropping, A4 multi-card PVC sheets, and prepaid UPI wallet.
              </p>
            </div>

            {/* 3 Simple Steps */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-2.5">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold">1. Create Account</div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Quick 15-second signup with your mobile number.
                </p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
                <div className="w-8 h-8 rounded-lg bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-400 flex items-center justify-center mb-2.5">
                  <QrCode className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold">2. Add UPI Balance</div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Scan dynamic UPI QR (₹100, ₹200 or custom) at 0% fee.
                </p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
                <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-400 flex items-center justify-center mb-2.5">
                  <Printer className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold">3. Print &amp; Download</div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  1-click wallet pay for crisp CR80 PDF &amp; PNG cards.
                </p>
              </div>
            </div>

            {/* Services Showcase */}
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Included Inside Your Dashboard
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FEATURES.map((f) => {
                  const Icon = f.icon;
                  return (
                    <div
                      key={f.title}
                      className="flex items-start gap-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5"
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${f.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {f.title}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {f.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: Register / Login Card (Primary focus on mobile & desktop) */}
          <div className="lg:col-span-5 order-1 lg:order-2 lg:sticky lg:top-24">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-xl shadow-slate-900/5 space-y-5">
              {/* Mode Tabs */}
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError(null);
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    mode === "register"
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" /> Create Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError(null);
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    mode === "login"
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" /> Sign In
                </button>
              </div>

              {mode === "register" ? (
                <form onSubmit={handleRegister} className="space-y-3.5">
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight">
                      Register for SevaCraft Studio
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Get your personal VLE dashboard &amp; prepaid UPI wallet.
                    </p>
                  </div>

                  {error && (
                    <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300 font-medium">
                      {error}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Full Name / Shop Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rajesh CSC Center"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Mobile Number (10 Digits)
                    </label>
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Create Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      required
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-emerald-600 rounded shrink-0"
                    />
                    <span className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      I agree to the{" "}
                      <Link href="/legal/terms" className="font-semibold text-emerald-600 hover:underline">
                        Terms of Service
                      </Link>{" "}
                      and confirm I will use SevaCraft Studio only for formatting genuine documents with the holder&apos;s consent. Forgery or misuse is strictly prohibited.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        Create Account &amp; Enter Portal <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs text-slate-500 pt-1">
                    Already registered?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("login");
                        setError(null);
                      }}
                      className="font-bold text-emerald-600 hover:underline cursor-pointer"
                    >
                      Sign In here
                    </button>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight">
                      Welcome Back
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Sign in with your registered mobile number &amp; password.
                    </p>
                  </div>

                  {error && (
                    <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300 font-medium">
                      {error}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      required
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-emerald-600 rounded shrink-0"
                    />
                    <span className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      I agree to the{" "}
                      <Link href="/legal/terms" className="font-semibold text-emerald-600 hover:underline">
                        Terms of Service
                      </Link>{" "}
                      and confirm I will use SevaCraft Studio only for formatting genuine documents with the holder&apos;s consent. Forgery or misuse is strictly prohibited.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        Sign In to Dashboard <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs text-slate-500 pt-1">
                    New to SevaCraft Studio?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("register");
                        setError(null);
                      }}
                      className="font-bold text-emerald-600 hover:underline cursor-pointer"
                    >
                      Create Free Account
                    </button>
                  </p>
                </form>
              )}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-2 text-[11px] text-slate-400">
                <Lock className="w-3.5 h-3.5 text-emerald-500" />
                Private account · Zero citizen card data stored on server
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Public Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 py-5 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <div>
            © {new Date().getFullYear()} <span className="font-semibold text-slate-700 dark:text-slate-300">SevaCraft Studio</span> · Digital Card Formatting &amp; VLE Utility Portal
          </div>
          <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link href="/legal/about" className="hover:text-emerald-600 transition">About</Link>
            <Link href="/legal/contact" className="hover:text-emerald-600 transition">Contact</Link>
            <Link href="/legal/privacy" className="hover:text-emerald-600 transition">Privacy</Link>
            <Link href="/legal/terms" className="hover:text-emerald-600 transition">Terms</Link>
            <Link href="/legal/refund" className="hover:text-emerald-600 transition">Refund Policy</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
