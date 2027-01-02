import type { Metadata } from "next";

export const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL || "https://sevacraft.200-141-1-187.sslip.io").replace(/\/+$/, "");

export const SITE_NAME = "SevaCraft Studio";
export const SITE_TAGLINE = "CR80 PVC Card Maker & Digital VLE Utility Portal";

export function buildToolMetadata({
  title,
  description,
  path,
  keywords,
}: {
  title: string;
  description: string;
  path: string;
  keywords: string[];
}): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
    },
  };
}
