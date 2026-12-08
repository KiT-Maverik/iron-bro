import type { NextConfig } from 'next';
import { publicPageJsonRewrites } from './seo/publicPageJsonRoutes';

const nextConfig: NextConfig = {
    async rewrites() {
        return publicPageJsonRewrites();
    },
    // Consume the built workspace entrypoints without copying DB/contract logic.
    transpilePackages: ['@iron-bro/api', '@iron-bro/api-hooks', '@iron-bro/contracts', '@iron-bro/db'],
    // The MCP server loads this Markdown file at runtime via node:fs.
    // Include it in the /api/mcp serverless bundle on Vercel.
    outputFileTracingIncludes: {
        '/api/mcp': ['./mcp/serverInstructions.md'],
    },
};

export default nextConfig;
