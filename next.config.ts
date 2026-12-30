import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Local verification site: demos use local SVG placeholders (offline) — serve images as-is.
  images: { unoptimized: true },
}

export default nextConfig
