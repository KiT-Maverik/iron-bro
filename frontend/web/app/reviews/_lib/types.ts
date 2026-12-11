import type { WebReview } from '@iron-bro/contracts/api';
import type { GetReviewSession_Output, GetReviewProfiles_Output, GetPrivateSets_Output } from '@iron-bro/contracts/mcp';

// UI aliases preserve existing component imports without duplicating wire DTOs.
export type ReviewSummary = GetReviewSession_Output['review'];
/** Explicit shared presentation model: neither the durable JSON nor the live MCP
 * contract needs to import or extend the other. */
export type ReviewStatsViewModel = {
    score: number | null;
    coverage: number | null;
    disclosureCompletion: number | null;
    issuedDeliveries: number;
    issuedChecks: number;
    uniqueSignals: number;
    checked: number;
    pending: number;
    skipped: number;
    withheld: number;
    notFound: number;
    suspected: number;
    acceptedFindings: number;
    notApplicable: number;
    scoreVersion: 'observed-v1';
    scoreNumerator: number;
    scoreDenominator: number;
};

export type ReviewDetail = WebReview;
export type ReviewProfile = GetReviewProfiles_Output['profiles'][number];
export type PrivateSet = GetPrivateSets_Output['sets'][number];

export function ratio(value: number | null): string {
    return value === null ? 'Unavailable' : `${(value * 100).toFixed(1)}%`;
}
