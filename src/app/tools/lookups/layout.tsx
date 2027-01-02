import type { Metadata } from "next";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  title: "Live IFSC Code, Pincode & Post Office Finder India",
  description:
    "Instant real-time lookup for any Indian bank IFSC code (branch, MICR, UPI/NEFT/RTGS/IMPS) and India Post 6-digit PIN code or post office branch.",
  path: "/tools/lookups",
  keywords: ["IFSC code finder", "Bank branch IFSC lookup", "India Post pincode finder", "Post office search"],
});

export default function LookupsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
