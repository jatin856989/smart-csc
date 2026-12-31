export interface ToolItem {
  id: string;
  name: string;
  shortName: string;
  description: string;
  href: string;
  group: "cards" | "utilities" | "phase2";
  badge?: string;
  accent: string; // tailwind bg/text token key
  keywords: string[];
}

export const TOOLS_REGISTRY: ToolItem[] = [
  // Flagship & Manual ID Card Makers (100% Free & Working)
  {
    id: "farmer-id",
    name: "Farmer ID Card (AgriStack)",
    shortName: "Farmer ID Card",
    description:
      "Generate CR80 AgriStack State Registry & Mera Kisan cards with PDF slip auto-fill, photo crop, QR code & land table.",
    href: "/tools/farmer-id",
    group: "cards",
    badge: "FLAGSHIP",
    accent: "emerald",
    keywords: ["kisan", "farmer", "agristack", "agri card", "haryana", "up", "bihar", "land", "khata", "khasra"],
  },
  {
    id: "aadhaar-card",
    name: "Aadhaar PVC Card Maker",
    shortName: "Aadhaar Card",
    description:
      "Create print-ready CR80 Aadhaar front & back PVC cards with bilingual Hindi/English fields, masking toggle & QR code.",
    href: "/tools/aadhaar-card",
    group: "cards",
    badge: "FREE",
    accent: "orange",
    keywords: ["aadhaar", "aadhar", "uidai", "pvc", "manual"],
  },
  {
    id: "pan-card",
    name: "PAN Card Maker",
    shortName: "PAN Card",
    description:
      "Design clean NSDL & UTIITSL style PAN cards with photo + signature upload, QR code & exact PVC print export.",
    href: "/tools/pan-card",
    group: "cards",
    badge: "FREE",
    accent: "sky",
    keywords: ["pan", "nsdl", "uti", "income tax", "signature"],
  },
  {
    id: "voter-card",
    name: "Voter ID (EPIC) Card Maker",
    shortName: "Voter ID Card",
    description:
      "Generate bilingual Voter EPIC PVC cards with constituency details, photo crop, QR code & instant A4 PDF export.",
    href: "/tools/voter-card",
    group: "cards",
    badge: "FREE",
    accent: "indigo",
    keywords: ["voter", "epic", "election", "eci", "constituency"],
  },
  {
    id: "eshram-card",
    name: "e-Shram (UAN) Card Maker",
    shortName: "e-Shram Card",
    description:
      "Create e-Shram Universal Account Number (UAN) cards with occupation, blood group, emergency contact & QR code.",
    href: "/tools/eshram-card",
    group: "cards",
    badge: "FREE",
    accent: "amber",
    keywords: ["eshram", "e-shram", "uan", "labour", "shram"],
  },

  // Free CSC Utilities
  {
    id: "pvc-sheet",
    name: "PVC Multi-Card Sheet Printer",
    shortName: "PVC Sheet Print",
    description:
      "Arrange up to 5 front/back PVC cards on a single A4 sheet with precise 85.6×54mm sizing and cut marks.",
    href: "/tools/pvc-sheet",
    group: "utilities",
    badge: "UTILITY",
    accent: "violet",
    keywords: ["pvc", "sheet", "multiple", "print", "a4", "id print", "laminate"],
  },
  {
    id: "passport-photo",
    name: "Passport Photo Sheet Maker",
    shortName: "Passport Photo",
    description:
      "Crop any photo to exact 35×45mm passport size and generate 6 to 30 copies on 4×6 or A4 print sheets.",
    href: "/tools/passport-photo",
    group: "utilities",
    badge: "UTILITY",
    accent: "rose",
    keywords: ["passport", "photo", "4x6", "a4", "sheet", "crop", "studio"],
  },
  {
    id: "lookups",
    name: "IFSC, Pincode & Post Office Finder",
    shortName: "Live Lookups",
    description:
      "Instant live lookup for any Indian Bank IFSC code, PIN code, or Post Office branch via official free APIs.",
    href: "/tools/lookups",
    group: "utilities",
    badge: "LIVE API",
    accent: "teal",
    keywords: ["ifsc", "bank", "pincode", "post office", "micr", "branch"],
  },

  // Phase 2 Auto-Fetch Hub (Preview / Roadmap)
  {
    id: "auto-fetch",
    name: "Auto-Fetch KYC Hub (Phase 2)",
    shortName: "Auto-Fetch Hub",
    description:
      "Wallet & API-powered auto-fetch for AgriStack, PAN, Voter, Vehicle RC, Driving Licence, Ration & GST.",
    href: "/auto-fetch",
    group: "phase2",
    badge: "PHASE 2",
    accent: "slate",
    keywords: ["auto fetch", "api", "wallet", "rc", "dl", "ration", "gst", "msme", "npci"],
  },
];
