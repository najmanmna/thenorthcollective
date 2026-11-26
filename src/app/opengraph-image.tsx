import { ImageResponse } from "next/og";

export const alt = "The North Collective — Curated Global Finds, Sourced from Canada";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

// Fetched over HTTP rather than read from the bundle with node:fs. The
// Workers runtime's Node-compat fs layer doesn't reliably resolve bundled
// public/ paths containing spaces (this file's name has one) — it worked
// during `next build` on Node, then 500'd the first time it actually ran in
// production because the prerendered copy had always been served straight
// from cache before that. Fetching the already-publicly-served asset avoids
// the bundle path lookup entirely.
const LOGO_URL = "https://northcollectivestore.com/North%20Collective%20Logo%20copy.png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1a1815",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO_URL} height={560} width={560} alt="" />
      </div>
    ),
    { ...size }
  );
}
