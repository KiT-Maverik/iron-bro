import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import type { NextRequest } from 'next/server';

/**
 * The BFF accepts Cloudflare's client-IP header only when its origin is inaccessible
 * without Cloudflare. In production a missing trusted edge is fail-closed, not global quota.
 * No raw IP is passed to the backend.
 */
export function authClientHeaders(request: NextRequest): Record<string, string> {
    const secret = process.env.IRON_BRO_INTERNAL_API_KEY ?? '';
    if (secret.length < 32) throw new Error('Internal authentication key unavailable');
    let clientIp = '127.0.0.1';
    if (process.env.NODE_ENV === 'production') {
        if (process.env.IRON_BRO_CF_AUTH_EDGE !== 'true') throw new Error('Trusted auth edge not configured');
        clientIp = request.headers.get('cf-connecting-ip') ?? '';
        if (!isIP(clientIp)) throw new Error('Missing trusted client address');
    }
    const id = createHmac('sha256', secret)
        .update('auth-client:' + clientIp)
        .digest('hex');
    const signature = createHmac('sha256', secret)
        .update('auth-client-proof:' + id)
        .digest('hex');
    return { 'x-ironbro-auth-client': id, 'x-ironbro-auth-client-sig': signature };
}
