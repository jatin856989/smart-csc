import type { Metadata } from "next";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  title: "PVC Multi-Card A4 Sheet Printer — 5 Cards on 1 Page",
  description:
    "Arrange up to 5 front and back CR80 PVC ID cards (85.6 × 54 mm) on a single print-ready A4 sheet with optional cut guides.",
  path: "/tools/pvc-sheet",
  keywords: ["PVC card A4 sheet printer", "Multiple ID card print on A4", "CR80 sheet layout"],
});

export default function PvcSheetLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
