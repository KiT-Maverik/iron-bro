import type { AuthInfo } from '@modelcontextprotocol/server';
import { z } from 'zod';

export const MCP_REQUIRED_SCOPE = 'ironbro:mcp';

export function mcpAgentAuthConfigured(): boolean {
    return Boolean(process.env.IRON_BRO_BACKEND_URL && (process.env.IRON_BRO_INTERNAL_API_KEY?.length ?? 0) >= 32);
}

/**
 * API key is the entire external principal: no OIDC, no cookies, no caller-
 * supplied user UUIDs. Only the database-backed internal verifier can resolve it.
 */
export async function verifyMcpBearerToken(_request: Request, bearerToken?: string): Promise<AuthInfo | undefined> {
    if (!bearerToken || !/^ibak_[A-Za-z0-9_-]{43}$/.test(bearerToken) || !mcpAgentAuthConfigured()) return undefined;
    try {
        const response = await fetch(new URL('/api/mcp/auth/verify-key', process.env.IRON_BRO_BACKEND_URL), {
            method: 'POST',
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(4000),
            headers: {
                'content-type': 'application/json',
                'x-ironbro-internal-key': process.env.IRON_BRO_INTERNAL_API_KEY!,
            },
            body: JSON.stringify({ key: bearerToken }),
        });
        if (!response.ok) return undefined;
        const result = z
            .object({
                userId: z.uuid(),
                ironbroId: z.uuid(),
                scopes: z.array(z.string()),
                claimed: z.boolean(),
            })
            .strict()
            .parse(await response.json());
        if (result.ironbroId !== result.userId || !result.scopes.includes(MCP_REQUIRED_SCOPE)) return undefined;
        return {
            token: bearerToken,
            scopes: result.scopes,
            clientId: 'ironbro-api-key',
            extra: { userId: result.userId, ironbroId: result.ironbroId, claimed: result.claimed },
        };
    } catch {
        return undefined;
    }
}
