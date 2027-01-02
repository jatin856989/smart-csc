import type { Metadata } from "next";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  title: "e-Shram (UAN) PVC Card Maker — Print Ready A4 PDF",
  description:
    "Create print-ready e-Shram Universal Account Number (UAN) CR80 PVC cards with occupation, blood group, emergency contact, photo cropper, and QR code.",
  path: "/tools/eshram-card",
  keywords: ["e-Shram card maker", "UAN PVC card print", "e-Shram A4 PDF"],
});

export default function EshramLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
