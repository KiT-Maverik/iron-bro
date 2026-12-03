import { createHash } from 'node:crypto';
import {
    GetSignalsApi_Response_Schema,
    GetSignalsPremiumApi_Response_Schema,
    GetReviewSignalsApi_Response_Schema,
    GetSampledSignalsApi_Response_Schema,
} from '@iron-bro/contracts/api';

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

/** Cached replay does not reissue any bearer share link. */
export function parseReplayResponse(receipt: unknown, isPremium: boolean, logical: boolean, sampled: boolean) {
    if (sampled) return GetSampledSignalsApi_Response_Schema.parse(receipt);
    if (logical) return GetReviewSignalsApi_Response_Schema.parse(receipt);
    return isPremium
        ? GetSignalsPremiumApi_Response_Schema.parse(receipt)
        : GetSignalsApi_Response_Schema.parse(receipt);
}
