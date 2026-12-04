import { createHash } from 'node:crypto';
import type { DeliveryKind, DeliveryResult } from './deliveryResult.js';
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

/** Persisted JSON is untrusted; validate exactly the schema associated with the requested variant. */
export function parseReplayResponse(receipt: unknown, kind: DeliveryKind): DeliveryResult {
    switch (kind) {
        case 'free':
            return { kind: 'free', value: GetSignalsApi_Response_Schema.parse(receipt) };
        case 'premium':
            return { kind: 'premium', value: GetSignalsPremiumApi_Response_Schema.parse(receipt) };
        case 'review':
            return { kind: 'review', value: GetReviewSignalsApi_Response_Schema.parse(receipt) };
        case 'sampled':
            return { kind: 'sampled', value: GetSampledSignalsApi_Response_Schema.parse(receipt) };
    }
}
