"use client";

import { useCallback, useEffect, useState } from "react";

export interface ServicePaymentState {
  loadingConfig: boolean;
  price: number;
  paymentRequired: boolean;
  serviceName: string;
  authenticated: boolean;
  walletBalance: number;
  needsTopup: boolean;
  isLocked: boolean;
  isUnlocked: boolean;
  paying: boolean;
  lastPaymentId: string | null;
  error: string | null;
  startPayment: (detail?: string) => Promise<boolean>;
}

/**
 * Manages Admin-configured pricing + 1-click Prepaid Wallet deduction.
 * Unlock is bound to `cardFingerprint` in memory: editing any detail or refreshing auto-relocks.
 */
export function useServicePayment(
  serviceId: string,
  cardFingerprint: string
): ServicePaymentState {
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [price, setPrice] = useState(0);
  const [paymentRequired, setPaymentRequired] = useState(false);
  const [serviceName, setServiceName] = useState(serviceId);
  const [authenticated, setAuthenticated] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [unlockedFp, setUnlockedFp] = useState<string | null>(null);
  const [lastPaymentId, setLastPaymentId] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const [cfgRes, meRes] = await Promise.all([
        fetch("/api/public-config", { cache: "no-store" }),
        fetch("/api/auth/me", { cache: "no-store" }),
      ]);
      if (cfgRes.ok) {
        const cfg = await cfgRes.json();
        const svc = cfg?.services?.find((s: { id: string }) => s.id === serviceId);
        if (svc) {
          setPrice(Number(svc.price) || 0);
          setPaymentRequired(Boolean(svc.paymentRequired));
          setServiceName(svc.name || serviceId);
        }
      }
      if (meRes.ok) {
        const me = await meRes.json();
        setAuthenticated(Boolean(me?.authenticated && me?.user));
        setWalletBalance(Number(me?.user?.balance) || 0);
      }
    } catch {
      // ignore transient network errors
    } finally {
      setLoadingConfig(false);
    }
  }, [serviceId]);

  useEffect(() => {
    loadStatus();
    const onUpdate = () => loadStatus();
    window.addEventListener("sevacraft-wallet-updated", onUpdate);
    return () => window.removeEventListener("sevacraft-wallet-updated", onUpdate);
  }, [loadStatus]);

  const isUnlocked = !paymentRequired || price <= 0 || unlockedFp === cardFingerprint;
  const isLocked = paymentRequired && price > 0 && !isUnlocked;
  const needsTopup = authenticated && isLocked && walletBalance < price;

  const startPayment = useCallback(
    async (detail = ""): Promise<boolean> => {
      if (!isLocked) return true;
      setError(null);

      if (!authenticated) {
        const next = typeof window !== "undefined" ? window.location.pathname : "/";
        window.location.href = `/login?next=${encodeURIComponent(next)}`;
        return false;
      }

      if (walletBalance < price) {
        setError(`Insufficient wallet balance (₹${walletBalance}). Please add at least ₹${price} to your wallet.`);
        return false;
      }

      setPaying(true);
      try {
        const res = await fetch("/api/wallet/deduct", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ serviceId, cardFingerprint, detail }),
        });
        const data = await res.json();

        if (res.status === 401) {
          const next = typeof window !== "undefined" ? window.location.pathname : "/";
          window.location.href = `/login?next=${encodeURIComponent(next)}`;
          return false;
        }

        if (!res.ok) {
          setError(data?.error || "Could not deduct from wallet.");
          if (typeof data?.balance === "number") setWalletBalance(data.balance);
          return false;
        }

        setUnlockedFp(cardFingerprint);
        if (typeof data.newBalance === "number") setWalletBalance(data.newBalance);
        if (data.txnId) setLastPaymentId(data.txnId);
        window.dispatchEvent(new Event("sevacraft-wallet-updated"));
        return true;
      } catch {
        setError("Network error while processing wallet payment.");
        return false;
      } finally {
        setPaying(false);
      }
    },
    [isLocked, authenticated, walletBalance, price, serviceId, cardFingerprint]
  );

  return {
    loadingConfig,
    price,
    paymentRequired,
    serviceName,
    authenticated,
    walletBalance,
    needsTopup,
    isLocked,
    isUnlocked,
    paying,
    lastPaymentId,
    error,
    startPayment,
  };
}
