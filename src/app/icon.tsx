import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#050505",
          borderRadius: 7,
        }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M3 5H17V9H11.5L7.5 19H3.2L7.2 9H3V5Z" fill="#FFFFFF" />
          <path
            d="M19 5H22V19H18V10.5L14.5 19H10.5L16.2 5H19Z"
            fill="#FFFFFF"
            fillOpacity="0.9"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
