export type ReviewSummary = {
    reviewSessionId: string;
    status: 'open' | 'completed' | 'cancelled';
    visibility: 'private' | 'unlisted';
    createdAt: string;
    completedAt: string | null;
    issuedDeliveries: number;
    issuedChecks: number;
    uniqueSignals: number;
    checked: number;
    skipped: number;
    withheld: number;
    pending: number;
    notFound: number;
    suspected: number;
    notApplicable: number;
    humanConfirmed: number;
    coverage: number | null;
    disclosureCompletion: number | null;
    score: number | null;
    scoreVersion: 'observed-v1';
    scoreNumerator: number;
    scoreDenominator: number;
};
export type ReviewDetail = ReviewSummary & {
    name: string | null;
    description: string | null;
    createdTier: 'free' | 'premium';
    reviewProfileId: string | null;
    hasShareLink: boolean;
};
export type ReviewProfile = {
    id: string;
    name: string;
    description: string | null;
    revision: number;
    createdAt: string;
    updatedAt: string;
    config?: {
        category?: string;
        area?: string;
        setId?: string;
        architectureStyles?: string[];
        projectContext?: Record<string, string[] | 'withheld'>;
        defaultMode?: 'random' | 'balanced' | 'unexplored' | 'regression';
        defaultSize?: number;
    };
};
export type PrivateSet = {
    id: string;
    name: string;
    description: string | null;
    revision: number;
    createdAt: string;
    updatedAt: string;
    signalIds?: string[];
};
export function ratio(value: number | null): string {
    return value === null ? 'Unavailable' : `${(value * 100).toFixed(1)}%`;
}
