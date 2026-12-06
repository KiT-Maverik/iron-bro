/** Historical API delivery variants: TEST-ONLY, never registered for MCP. */
import type { GetSignalsApi_Response, GetSignalsPremiumApi_Response } from '@iron-bro/contracts/testing/legacy';
import type { GetReviewSignals_Output, GetSampledSignals_Output } from '@iron-bro/contracts/testing/legacy';

/** A mismatched tag and response is a compile-time error, not an unchecked overload. */
export type DeliveryKind = 'free' | 'premium' | 'review' | 'sampled';
export type DeliveryResult =
    | { kind: 'free'; value: GetSignalsApi_Response }
    | { kind: 'premium'; value: GetSignalsPremiumApi_Response }
    | { kind: 'review'; value: GetReviewSignals_Output }
    | { kind: 'sampled'; value: GetSampledSignals_Output };

type Common = Pick<
    GetSignalsApi_Response,
    'requestId' | 'signals' | 'pagination' | 'hasReporterProfile' | 'effectiveFilters'
>;
type Details = {
    isPremium: boolean;
    reviewSessionId?: string;
    sharePath?: string;
    sampling?: GetSampledSignals_Output['sampling'];
    thresholds?: GetSignalsPremiumApi_Response['thresholds'];
};
export function createDeliveryResult(kind: DeliveryKind, common: Common, details: Details): DeliveryResult {
    switch (kind) {
        case 'free':
            if (details.isPremium || details.reviewSessionId || details.sampling)
                throw new Error('Inconsistent Free delivery variant');
            return { kind: 'free', value: { ...common, isPremium: false } satisfies GetSignalsApi_Response };
        case 'premium':
            if (!details.isPremium || details.reviewSessionId || details.sampling)
                throw new Error('Inconsistent Premium delivery variant');
            return {
                kind: 'premium',
                value: {
                    ...common,
                    isPremium: true,
                    thresholds: details.thresholds,
                } satisfies GetSignalsPremiumApi_Response,
            };
        case 'review':
            if (!details.reviewSessionId || details.sampling) throw new Error('Inconsistent review delivery variant');
            return {
                kind: 'review',
                value: {
                    ...common,
                    isPremium: details.isPremium,
                    ...(details.isPremium && details.thresholds ? { thresholds: details.thresholds } : {}),
                    reviewSessionId: details.reviewSessionId,
                    ...(details.sharePath ? { sharePath: details.sharePath } : {}),
                } satisfies GetReviewSignals_Output,
            };
        case 'sampled':
            if (!details.isPremium || !details.reviewSessionId || !details.sampling)
                throw new Error('Inconsistent sampled delivery variant');
            return {
                kind: 'sampled',
                value: {
                    ...common,
                    isPremium: true,
                    thresholds: details.thresholds,
                    reviewSessionId: details.reviewSessionId,
                    ...(details.sharePath ? { sharePath: details.sharePath } : {}),
                    sampling: details.sampling,
                } satisfies GetSampledSignals_Output,
            };
    }
}
