import type {
    WebReview,
    GetReviewProfiles_Output,
    GetPrivateSets_Output,
} from '@iron-bro/contracts/api';
import type { GetReviewSession_Output } from '@iron-bro/contracts/mcp';

// UI aliases preserve existing component imports without duplicating wire DTOs.
export type ReviewSummary = GetReviewSession_Output['review'];
export type ReviewDetail = WebReview;
export type ReviewProfile = GetReviewProfiles_Output['profiles'][number];
export type PrivateSet = GetPrivateSets_Output['sets'][number];

export function ratio(value: number | null): string {
    return value === null ? 'Unavailable' : `${(value * 100).toFixed(1)}%`;
}
