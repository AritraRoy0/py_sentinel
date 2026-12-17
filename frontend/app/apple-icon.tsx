import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS home screen icon: the shield on a white tile (iOS adds the rounded corners itself)
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
        }}
      >
        <svg width="128" height="128" viewBox="0 0 32 32">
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
      </div>
    ),
    size,
  );
}
