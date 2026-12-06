import { metadataCorsOptionsRequestHandler, protectedResourceHandler } from 'mcp-handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const issuer = process.env.IRON_BRO_MCP_OIDC_ISSUER;
const handler = issuer?.startsWith('https://') ? protectedResourceHandler({ authServerUrls: [issuer] }) : null;
export function GET(request: Request) {
    if (!handler)
        return new Response('OAuth resource not configured', {
            status: 503,
            headers: { 'cache-control': 'no-store' },
        });
    return handler(request);
}
export const OPTIONS = metadataCorsOptionsRequestHandler();
