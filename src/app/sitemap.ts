import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
    { path: "/", priority: 1.0, changeFrequency: "daily" },
    { path: "/tools/farmer-id", priority: 0.95, changeFrequency: "weekly" },
    { path: "/tools/aadhaar-card", priority: 0.9, changeFrequency: "weekly" },
    { path: "/tools/pan-card", priority: 0.9, changeFrequency: "weekly" },
    { path: "/tools/voter-card", priority: 0.9, changeFrequency: "weekly" },
    { path: "/tools/eshram-card", priority: 0.9, changeFrequency: "weekly" },
    { path: "/tools/pvc-sheet", priority: 0.85, changeFrequency: "weekly" },
    { path: "/tools/passport-photo", priority: 0.85, changeFrequency: "weekly" },
    { path: "/tools/lookups", priority: 0.85, changeFrequency: "monthly" },
    { path: "/auto-fetch", priority: 0.7, changeFrequency: "monthly" },
    { path: "/legal/about", priority: 0.5, changeFrequency: "monthly" },
    { path: "/legal/contact", priority: 0.5, changeFrequency: "monthly" },
    { path: "/legal/privacy", priority: 0.4, changeFrequency: "monthly" },
    { path: "/legal/terms", priority: 0.4, changeFrequency: "monthly" },
    { path: "/legal/refund", priority: 0.4, changeFrequency: "monthly" },
  ];

  return routes.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
