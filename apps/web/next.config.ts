import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@shorts/shared",
    "@shorts/supabase",
    "@shorts/ai-engine",
    "@shorts/render-queue",
    "@shorts/video-engine"
  ]
};

export default nextConfig;

