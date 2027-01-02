import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SevaCraft Studio — CR80 PVC Card Maker & VLE Utility Portal",
    short_name: "SevaCraft",
    description:
      "Generate crisp CR80 PVC Farmer ID (AgriStack & Mera Kisan), Aadhaar, PAN, Voter, e-Shram cards, PVC A4 print sheets, Passport Photo sheets, and live IFSC/Pincode lookups.",
    start_url: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#059669",
    lang: "en-IN",
    categories: ["utilities", "productivity", "business"],
  };
}
