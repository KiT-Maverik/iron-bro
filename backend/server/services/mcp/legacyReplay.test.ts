/** Historical persisted delivery replay: TEST-ONLY, not callable by live MCP. */
import type { DeliveryKind, DeliveryResult } from './legacyDeliveryResult.test.js';
import {
    GetSignalsApi_Response_Schema,
    GetSignalsPremiumApi_Response_Schema,
    GetReviewSignalsApi_Response_Schema,
    GetSampledSignalsApi_Response_Schema,
} from '@iron-bro/contracts/testing/legacy';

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
