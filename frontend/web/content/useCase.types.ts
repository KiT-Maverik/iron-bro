/** User-facing access categories, not paid plans or subscription tiers. */
export type UseCaseAccessCategory = 'ainakin-slopwalker' | 'the-high-ground';

/** Canonical use-case copy shared by the website and agent-readable projections. */
export type UseCase = {
    id: string;
    index: string;
    accessCategory: UseCaseAccessCategory;
    title: string;
    hook: string;
    challenge: string;
    approach: string;
    value: string;
};
