import 'server-only';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { z } from 'zod';

export const FLOW_COOKIE = 'ironbro_stepup_flow';
const FLOW_SECONDS = 5 * 60;
export type StepUpAction = 'security-grant' | 'safeguard-update' | 'safeguards-update' | 'anonymization-update' | 'review-anonymize';
const schema = z
    .object({
        action: z.enum(['security-grant', 'safeguard-update', 'safeguards-update', 'anonymization-update', 'review-anonymize']),
        payload: z.record(z.string(), z.unknown()),
        challengeId: z.uuid(),
        createdAt: z.number().int().positive(),
    })
    .strict();
export type StepUpFlow = z.infer<typeof schema>;

function secret(): Buffer {
    const encoded = process.env.IRON_BRO_WEB_STEPUP_KEY ?? '';
    const key = Buffer.from(encoded, 'base64url');
    if (key.length !== 32 || key.toString('base64url') !== encoded)
        throw new Error('Step-up cookie encryption unavailable');
    return key;
}
/** Sensitive payload stays authenticated and encrypted in a short-lived HttpOnly cookie. */
export function sealFlow(raw: StepUpFlow): string {
    const flow = schema.parse(raw),
        iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', secret(), iv);
    const plain = Buffer.from(JSON.stringify(flow), 'utf8');
    if (plain.length > 16384) throw new Error('Step-up request too large');
    const encrypted = Buffer.concat([cipher.update(deflateRawSync(plain)), cipher.final()]);
    const result = Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url');
    if (result.length > 3800) throw new Error('Step-up cookie too large');
    return result;
}
export function openFlow(raw: string | undefined): StepUpFlow | null {
    if (!raw || raw.length > 3800) return null;
    try {
        const buffer = Buffer.from(raw, 'base64url');
        if (buffer.length < 29 || buffer.toString('base64url') !== raw) return null;
        const decipher = createDecipheriv('aes-256-gcm', secret(), buffer.subarray(0, 12));
        decipher.setAuthTag(buffer.subarray(12, 28));
        const compressed = Buffer.concat([decipher.update(buffer.subarray(28)), decipher.final()]);
        const plain = inflateRawSync(compressed, { maxOutputLength: 16384 });
        const result = schema.parse(JSON.parse(plain.toString('utf8')));
        if (result.createdAt > Date.now() + 5000 || Date.now() - result.createdAt > FLOW_SECONDS * 1000) return null;
        return result;
    } catch {
        return null;
    }
}
