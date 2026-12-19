import type { NextConfig } from "next";
const config: NextConfig = {
  output: "export",
  agentRules: false,
  experimental: { agentUpgrade: false },
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: process.cwd() },
  devIndicators: false,
};
export default config;
