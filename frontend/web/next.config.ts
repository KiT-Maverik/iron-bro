import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Consume the built workspace entrypoints without copying DB/contract logic.
  transpilePackages: ["@art/contracts", "@art/db"],
};

export default nextConfig;
