import type { Metadata } from "next";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  title: "AgriStack Farmer ID Card Maker & Kisan Card Print",
  description:
    "Create print-ready CR80 AgriStack State Registry (Haryana, UP, Bihar & all states) and Mera Kisan PVC cards. Upload your Farmer Registration Form PDF slip to auto-fill farmer details, photo, and land records.",
  path: "/tools/farmer-id",
  keywords: [
    "AgriStack Farmer ID card print",
    "Farmer Registration Form to PVC card",
    "Haryana Farmer Registry card maker",
    "UP Farmer ID card print",
    "Bihar Kisan card maker",
    "Mera Kisan card PDF",
  ],
});

const FARMER_FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How do I convert a Farmer Registration Form PDF slip into a PVC Farmer ID card?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Click 'Upload PDF Slip' on the Farmer ID Card Studio, select your official Farmer Registration Form PDF, and SevaCraft Studio automatically extracts the farmer's name, DOB, mobile, address, embedded photograph, and all land ownership records directly inside your browser.",
      },
    },
    {
      "@type": "Question",
      name: "What size is the exported Farmer ID Card PDF?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Both Front and Back cards are exported at exact ISO CR80 PVC dimensions (85.6 mm × 54.0 mm) at 300+ DPI resolution on an A4 print-ready sheet, or as individual Front and Back PNG images.",
      },
    },
    {
      "@type": "Question",
      name: "Does SevaCraft Studio store my Farmer ID or Aadhaar details?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. All PDF slip parsing, photo cropping, and card rendering happen 100% locally in your browser with zero personal document storage on our servers.",
      },
    },
  ],
};

export default function FarmerIdLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FARMER_FAQ_LD) }}
      />
      {children}
    </>
  );
}
