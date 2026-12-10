import type { NextConfig } from 'next';
import { publicPageJsonRewrites } from './seo/publicPageJsonRoutes';

const nextConfig: NextConfig = {
    async headers() {
        // Owner settings must never be framed, indexed or cached by intermediaries.
        return ['/reviews/privacy', '/reviews/security'].map((source) => ({
            source,
            headers: [
                { key: 'X-Frame-Options', value: 'DENY' },
                { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
                { key: 'Referrer-Policy', value: 'no-referrer' },
                { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
                { key: 'Cache-Control', value: 'private, no-store' },
            ],
        }));
    },
    async rewrites() {
        // beforeFiles is required: ordinary rewrites do not override existing pages.
        return { beforeFiles: publicPageJsonRewrites(), afterFiles: [], fallback: [] };
    },
    // Consume the built workspace entrypoints without copying DB/contract logic.
    transpilePackages: ['@iron-bro/api', '@iron-bro/api-hooks', '@iron-bro/contracts', '@iron-bro/db'],
    // The opt-in Node MSW interceptor must run as a Node module, not a Turbopack client bundle.
    serverExternalPackages: ['msw', '@mswjs/interceptors'],
    // The MCP server loads this Markdown file at runtime via node:fs.
    // Include it in the /api/mcp serverless bundle on Vercel.
    outputFileTracingIncludes: {
        '/api/mcp': ['./mcp/serverInstructions.md'],
    },
};

export default nextConfig;
