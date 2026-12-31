"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeImgProps {
  value: string;
  size?: number;
  className?: string;
}

export function QrCodeImg({ value, size = 180, className = "" }: QrCodeImgProps) {
  const [src, setSrc] = useState<string>("");

  useEffect(() => {
    let active = true;
    const text = value.trim() || "SEVACRAFT-EMPTY";
    QRCode.toDataURL(text, {
      width: size * 2,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => {
        if (active) setSrc("");
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!src) {
    return (
      <div
        className={`bg-slate-100 animate-pulse rounded ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <img
      src={src}
      alt="QR Code"
      className={`block object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
