import { ImageResponse } from "next/og";
import { RULES } from "@/lib/rules";

export const alt = "PySentinel: find vulnerable packages and insecure code in your Python project";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The picture shown when a PySentinel link is shared on social networks and in chat apps
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #eff6ff 0%, #ffffff 55%)",
          color: "#111827",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 32 32">
            <path d="M16 2.5 4.5 7v8.3c0 6.9 4.9 12.6 11.5 14.2 6.6-1.6 11.5-7.3 11.5-14.2V7z" fill="#1d4ed8" />
            <path
              d="m10.6 16.3 3.7 3.7 7.1-7.4"
              fill="none"
              stroke="#fff"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span style={{ fontSize: 44, fontWeight: 700 }}>PySentinel</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <span style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1, letterSpacing: -1.5 }}>
            Find security problems in your Python project
          </span>
          <span style={{ fontSize: 32, color: "#4b5563", lineHeight: 1.35 }}>
            Vulnerable packages and {RULES.length} insecure code patterns, each explained with a plain-language fix.
          </span>
        </div>

        <div style={{ display: "flex", gap: 16, fontSize: 26, color: "#1d4ed8", fontWeight: 600 }}>
          {["requirements.txt", ".py files", "Code never run"].map((label) => (
            <span
              key={label}
              style={{ padding: "10px 22px", borderRadius: 999, background: "#ffffff", border: "2px solid #bfdbfe" }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
