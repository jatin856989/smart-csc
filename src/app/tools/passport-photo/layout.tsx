import type { Metadata } from "next";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  title: "Passport Photo Sheet Maker (35 × 45 mm) — 4×6 & A4 Print",
  description:
    "Crop any photo to exact 35 × 45 mm Indian passport dimensions and print 4 to 30 copies on 4×6 photo paper or A4 sheet with cut borders.",
  path: "/tools/passport-photo",
  keywords: ["Passport photo sheet maker", "35x45mm passport photo A4", "4x6 passport photo print"],
});

export default function PassportPhotoLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
