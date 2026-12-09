import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import { consumeClientAuthBudget } from '../services/auth/meatbagAuth.service.js';

/** Only the trusted Next BFF can assert a rate-limit identity (HMAC-bound). */
export async function requireAuthClientBudget(req: Request, kind: 'otp' | 'password' | 'verify' | 'agent') {
    const secret = process.env.IRON_BRO_INTERNAL_API_KEY ?? '';
    const id = req.get('x-ironbro-auth-client') ?? '';
    const proof = req.get('x-ironbro-auth-client-sig') ?? '';
    if (secret.length < 32 || !/^[a-f0-9]{64}$/.test(id) || !/^[a-f0-9]{64}$/.test(proof))
        throw new McpHttpError(403, 'TRUSTED_CLIENT_REQUIRED', 'Authentication requires trusted web gateway');
    const expected = createHmac('sha256', secret)
        .update('auth-client-proof:' + id)
        .digest();
    if (!timingSafeEqual(expected, Buffer.from(proof, 'hex')))
        throw new McpHttpError(403, 'TRUSTED_CLIENT_REQUIRED', 'Authentication requires trusted web gateway');
    await consumeClientAuthBudget(id, kind);
}
