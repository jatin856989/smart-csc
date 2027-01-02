"use client";

import { useCallback, useEffect, useState } from "react";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: unknown) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface ServicePaymentState {
  loadingConfig: boolean;
  price: number;
  paymentRequired: boolean;
  serviceName: string;
  isLocked: boolean;
  isUnlocked: boolean;
  paying: boolean;
  lastPaymentId: string | null;
  error: string | null;
  startPayment: (customerRef?: string) => Promise<boolean>;
}

/**
 * Manages live Admin-configured pricing and single-card Razorpay pay-per-use unlock.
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
  const [unlockedFp, setUnlockedFp] = useState<string | null>(null);
  const [lastPaymentId, setLastPaymentId] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/public-config", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (!active || !cfg?.services) return;
        const svc = cfg.services.find((s: { id: string }) => s.id === serviceId);
        if (svc) {
          setPrice(Number(svc.price) || 0);
          setPaymentRequired(Boolean(svc.paymentRequired));
          setServiceName(svc.name || serviceId);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingConfig(false);
      });
    return () => {
      active = false;
    };
  }, [serviceId]);

  const isUnlocked = !paymentRequired || price <= 0 || unlockedFp === cardFingerprint;
  const isLocked = paymentRequired && price > 0 && !isUnlocked;

  const startPayment = useCallback(
    async (customerRef = "Guest"): Promise<boolean> => {
      if (!isLocked) return true;
      setPaying(true);
      setError(null);

      try {
        const orderRes = await fetch("/api/payments/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ serviceId, cardFingerprint, customerRef }),
        });
        const orderData = await orderRes.json();

        if (!orderRes.ok) {
          setError(orderData?.error || "Unable to start payment.");
          setPaying(false);
          return false;
        }

        if (orderData.free) {
          setUnlockedFp(cardFingerprint);
          setPaying(false);
          return true;
        }

        const sdkLoaded = await loadRazorpayScript();
        if (!sdkLoaded || !window.Razorpay) {
          setError("Could not load Razorpay Checkout. Please check your internet connection.");
          setPaying(false);
          return false;
        }

        return await new Promise<boolean>((resolve) => {
          const rzp = new window.Razorpay!({
            key: orderData.keyId,
            amount: orderData.amount,
            currency: orderData.currency || "INR",
            name: orderData.brandName || "SevaCraft Studio",
            description: `${orderData.serviceName} (1-Time HD Export)`,
            order_id: orderData.orderId,
            theme: { color: "#059669" },
            modal: {
              ondismiss: () => {
                setPaying(false);
                resolve(false);
              },
            },
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              try {
                const verifyRes = await fetch("/api/payments/verify", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ...response,
                    serviceId,
                    cardFingerprint,
                  }),
                });
                const verifyData = await verifyRes.json();
                if (!verifyRes.ok || !verifyData.verified) {
                  setError(verifyData?.error || "Payment verification failed.");
                  setPaying(false);
                  resolve(false);
                  return;
                }
                setUnlockedFp(cardFingerprint);
                setLastPaymentId(verifyData.paymentId || response.razorpay_payment_id);
                setPaying(false);
                resolve(true);
              } catch {
                setError("Verification request failed. Please contact support with Payment ID.");
                setPaying(false);
                resolve(false);
              }
            },
          });

          rzp.on("payment.failed", (failResp: unknown) => {
            const desc =
              (failResp as { error?: { description?: string } })?.error?.description ||
              "Payment failed or cancelled.";
            setError(desc);
            setPaying(false);
            resolve(false);
          });

          rzp.open();
        });
      } catch {
        setError("Network error while initializing payment.");
        setPaying(false);
        return false;
      }
    },
    [isLocked, serviceId, cardFingerprint]
  );

  return {
    loadingConfig,
    price,
    paymentRequired,
    serviceName,
    isLocked,
    isUnlocked,
    paying,
    lastPaymentId,
    error,
    startPayment,
  };
}
