import type { Metadata } from "next";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  title: "Voter ID (e-EPIC) PVC Card Maker — Bilingual Print",
  description:
    "Create bilingual Hindi & English Voter ID (e-EPIC) CR80 PVC cards with photo cropper, assembly constituency details, QR code, and instant A4 PDF export.",
  path: "/tools/voter-card",
  keywords: ["Voter ID PVC card maker", "e-EPIC print", "Voter card CR80 PDF"],
});

export default function VoterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
