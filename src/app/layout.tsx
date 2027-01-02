import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PortalShell } from "@/components/PortalShell";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#059669" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — AgriStack Farmer ID, PAN, Aadhaar & PVC Card Maker`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Generate print-ready CR80 PVC Farmer ID (AgriStack & Mera Kisan), Aadhaar, PAN, Voter e-EPIC, and e-Shram cards with PDF slip auto-fill, 300+ DPI A4 PDF export, Passport Photo sheets, and live IFSC/Pincode lookups.",
  keywords: [
    "Farmer ID card maker",
    "AgriStack Farmer ID print",
    "Haryana Farmer Registry card",
    "Mera Kisan card generator",
    "Farmer registration slip to PVC card",
    "PVC card maker India",
    "CR80 card print A4 PDF",
    "PAN card PVC maker",
    "Aadhaar PVC card print",
    "Voter e-EPIC card maker",
    "e-Shram UAN card print",
    "Passport photo sheet maker 35x45mm",
    "IFSC code finder India",
    "India Post pincode finder",
    "VLE print tools",
    "SevaCraft Studio",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  applicationName: SITE_NAME,
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — CR80 PVC Card Maker & Digital VLE Utility Portal`,
    description:
      "Instant 300+ DPI CR80 PVC Farmer ID (AgriStack & Mera Kisan), PAN, Aadhaar, Voter & e-Shram card studio with PDF slip auto-fill and zero data stored.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — CR80 PVC Card Maker & Digital VLE Utility Portal`,
    description:
      "Generate crisp CR80 PVC Farmer ID, PAN, Aadhaar, Voter & e-Shram cards with PDF slip auto-fill and instant A4 PDF export.",
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      description:
        "Independent Indian digital document formatting and CR80 PVC card print studio for VLEs, print shops, and citizens.",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: ["en-IN", "hi-IN"],
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      url: SITE_URL,
      description:
        "Browser-based ISO CR80 (85.6 × 54 mm) PVC card studio for AgriStack Farmer ID, PAN, Aadhaar, Voter, e-Shram, A4 PVC multi-card sheets, Passport Photos, and live IFSC/Pincode lookup.",
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: "INR",
        lowPrice: "0",
        highPrice: "20",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
          rel="stylesheet"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body className="antialiased">
        <PortalShell>{children}</PortalShell>
      </body>
    </html>
  );
}
