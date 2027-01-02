import type { Metadata } from "next";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  title: "PAN Card Maker (NSDL & UTIITSL) — Photo & Signature Print",
  description:
    "Generate clean NSDL and UTIITSL style PAN PVC cards with interactive photo cropper, signature image upload or draw-signature pad, QR code, and A4 PDF export.",
  path: "/tools/pan-card",
  keywords: ["PAN card PVC maker", "NSDL PAN print", "UTIITSL PAN card layout", "PAN signature cropper"],
});

export default function PanLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
