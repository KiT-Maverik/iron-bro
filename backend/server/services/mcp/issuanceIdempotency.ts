import { createHash } from 'node:crypto';
function canonical(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(canonical);
    if (value !== null && typeof value === 'object')
        return Object.fromEntries(
            Object.entries(value)
                .filter(([, v]) => v !== undefined)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([key, item]) => [key, canonical(item)]),
        );
    return value;
}

/** Identifies request intent independently of JSON object property order. */
export function issuanceFingerprint(intent: unknown): string {
    return createHash('sha256')
        .update(JSON.stringify(canonical(intent)))
        .digest('hex');
}

