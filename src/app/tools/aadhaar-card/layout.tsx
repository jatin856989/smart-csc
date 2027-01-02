import type { Metadata } from "next";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  title: "Aadhaar PVC Card Maker — CR80 Front & Back Print",
  description:
    "Format bilingual Hindi & English Aadhaar PVC cards with photo cropper, masked Aadhaar toggle, QR code, and exact 85.6 × 54 mm A4 PDF export.",
  path: "/tools/aadhaar-card",
  keywords: ["Aadhaar PVC card maker", "Aadhaar CR80 print", "Masked Aadhaar card print"],
});

export default function AadhaarLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
