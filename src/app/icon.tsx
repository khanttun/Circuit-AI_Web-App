import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "32px",
          height: "32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#243B5A",
          color: "#F5F2EB",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: -0.4,
        }}
      >
        CA
      </div>
    ),
    size,
  );
}
