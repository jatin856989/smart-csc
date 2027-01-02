import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "SevaCraft Studio — CR80 PVC Card Maker & Digital VLE Utility Portal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #020617 0%, #064e3b 55%, #0f766e 100%)",
          color: "#ffffff",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "#10b981",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 900,
              color: "#022c22",
            }}
          >
            SC
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em" }}>
              SevaCraft Studio
            </div>
            <div style={{ fontSize: 16, color: "#a7f3d0", fontWeight: 600 }}>
              Digital Card &amp; VLE Print Suite
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 960 }}>
          <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.1, letterSpacing: "-0.03em" }}>
            CR80 PVC Farmer ID, PAN, Aadhaar, Voter &amp; e-Shram Studio
          </div>
          <div style={{ fontSize: 24, color: "#d1fae5", lineHeight: 1.4 }}>
            Auto-fill from Farmer Registration PDF slips · 300+ DPI Print &amp; A4 PDF · Passport Photo Sheets · Live IFSC &amp; Pincode
          </div>
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          {["AgriStack Farmer ID", "Exact 85.6 × 54 mm", "Zero Data Stored", "Instant A4 PDF"].map(
            (badge) => (
              <div
                key={badge}
                style={{
                  padding: "10px 20px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.22)",
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#ecfdf5",
                }}
              >
                {badge}
              </div>
            )
          )}
        </div>
      </div>
    ),
    { ...size }
  );
}
