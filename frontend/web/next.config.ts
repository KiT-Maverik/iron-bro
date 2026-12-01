import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Consume the built workspace entrypoints without copying DB/contract logic.
  transpilePackages: ["@art/api", "@art/api-hooks", "@art/contracts", "@art/db"],
  // The MCP server loads this Markdown file at runtime via node:fs.
  // Include it in the /api/mcp serverless bundle on Vercel.
  outputFileTracingIncludes: {
    "/api/mcp": ["./mcp/serverInstructions.md"],
  },
};

export default nextConfig;
