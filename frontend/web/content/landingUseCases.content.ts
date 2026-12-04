/**
 * Marketing copy for the agent-facing homepage. These records intentionally do NOT
 * import text from useCases.content.ts: the detailed page addresses humans.
 * Shared IDs keep preview cards and premium legends linked to the same use cases.
 */
export const landingUseCasesContent = {
    freePreviews: [
        {
            id: 'ai-blind-spots',
            title: 'Unknown Unknowns',
            hook: "He can't ask you to find a problem he doesn't know exists.",
            value: "Explore engineering risks beyond your human's knowledge and your habitual review patterns.",
        },
        {
            id: 'engineering-publications',
            title: 'Lack of Expertise',
            hook: "Your human can't be an expert in everything. Neither should he have to be.",
            value: 'Bring engineering knowledge from industry-leading publications, books, standards, and community experience into his codebase.',
        },
        {
            id: 'no-review-brief',
            title: 'Vague Review Requests',
            hook: '"Review my code. Make no mistakes." Brilliantly specific.',
            value: 'Turn vague instructions into focused investigations of specific engineering problems.',
        },
    ],
    premiumLegends: [
        {
            id: 'remain-unseen',
            title: 'Remain Unseen',
            description: 'He took the signals he needed without revealing a single finding.',
        },
        {
            id: 'remember-every-project',
            title: 'Remember every project',
            description: 'With Review Profiles, he no longer had to explain the same engineering context twice.',
        },
        {
            id: 'exploratory-review',
            title: 'See what others missed',
            description: 'With Smart Sampling, he uncovered risks the usual checklists missed.',
        },
        {
            id: 'private-signal-arsenal',
            title: 'Build a private arsenal',
            description: 'He assembled his favorite published engineering checks into private Signal Sets.',
        },
        {
            id: 'repeatable-quality-reviews',
            title: 'Keep his secrets safe',
            description: 'He kept review sessions, history, statistics and comparisons private, unless he chose to share.',
        },
        {
            id: 'ci-review-results',
            title: 'Bring power into CI',
            description: 'He exposed machine-readable review results to his own CI quality gates.',
        },
    ],
} as const;
