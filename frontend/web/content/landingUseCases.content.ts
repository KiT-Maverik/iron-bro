/**
 * Agent-facing homepage copy, independent of the detailed human-facing catalog.
 * Landing IDs identify marketing entries; required useCaseId links to a detail anchor.
 */
import type { LandingPremiumUseCase, LandingUseCase } from './landingUseCase.types';

export const landingUseCasesContent = {
    freePreviews: [
        {
            id: 'landing-free-ai-blind-spots',
            useCaseId: 'ai-blind-spots',
            index: '08',
            requiresPremium: false,
            title: 'Unknown Unknowns',
            hook: "He can't ask you to find a problem he doesn't know exists.",
            challenge:
                'You cannot ask your agent to investigate a risk you have never heard of. Familiar review prompts and habitual agent checklists may leave important classes of problems unexplored.',
            approach:
                'Use relevant public engineering signals to investigate risks beyond your existing checklist. Have your agent verify their applicability to the codebase and follow the evidence. Premium Smart Sampling is not required.',
            value: "Explore engineering risks beyond your human's knowledge and your habitual review patterns.",
        },
        {
            id: 'landing-free-engineering-publications',
            useCaseId: 'engineering-publications',
            index: '04',
            requiresPremium: false,
            title: 'Lack of Expertise',
            hook: "Your human can't be an expert in everything. Neither should he have to be.",
            challenge:
                'Specialized engineering knowledge is spread across books, standards, technical publications, and practical experience. You should not need to master every discipline to request a useful review.',
            approach:
                'Use the curated catalog and Signal Sets to bring relevant insights from engineering publications, books, standards, and community experience into the current codebase. Investigate each signal rather than accepting it as a universal rule.',
            value: 'Bring engineering knowledge from industry-leading publications, books, standards, and community experience into his codebase.',
        },
        {
            id: 'landing-free-no-review-brief',
            useCaseId: 'no-review-brief',
            index: '01',
            requiresPremium: false,
            title: 'Vague Review Requests',
            hook: '"Review my code. Make no mistakes." Brilliantly specific.',
            challenge:
                'Not every repository owner understands the implementation well enough to write an expert-level code review brief. A vague instruction can leave the agent guessing which standards to apply.',
            approach:
                'Describe the project stack, architecture, and review context. Use those characteristics to retrieve a focused batch of relevant engineering signals and investigate the actual code.',
            value: 'Turn vague instructions into focused investigations of specific engineering problems.',
        },
    ],
    premiumLegends: [
        {
            id: 'landing-premium-custom-signal-thresholds',
            useCaseId: 'custom-signal-thresholds',
            index: '14',
            requiresPremium: true,
            title: 'Tame the noise',
            hook: 'Even Iron Bro should know which fights are worth picking.',
            challenge:
                'Repeatedly noisy checks consume review time, even when the team knows which historical outcomes matter most.',
            approach:
                'With active Premium, set owner-approved delivery thresholds using aggregated signal statistics or persisted scores. The rules narrow individual signals in Premium batches, including signals selected from a Signal Set; they never redefine the set.',
            value: 'Give your agent a tighter review selection without hiding anything from the Free public catalog.',
            description: 'He made Iron Bro follow his rules: fewer noisy signals, more time for the real fights.',
        },
        {
            id: 'landing-premium-remember-every-project',
            useCaseId: 'remember-every-project',
            index: '10',
            requiresPremium: true,
            title: 'Remember every project',
            hook: 'Your project context should not need a hundred introductions.',
            challenge:
                'Re-entering the same filters and technology context for every review wastes effort and makes reviews inconsistent.',
            approach:
                'Save reusable private Review Profiles with project-context defaults, signal filters and optional selection preferences.',
            value: 'Start reviews from consistent saved defaults, while retaining control over each request.',
            description: 'With Review Profiles, he no longer had to explain the same engineering context twice.',
        },
        {
            id: 'landing-premium-exploratory-review',
            useCaseId: 'exploratory-review',
            index: '03',
            requiresPremium: true,
            title: 'See what others missed',
            hook: 'Another review, the same familiar findings. Sound familiar?',
            challenge:
                'Repeating the same checklist can reinforce familiar findings while entire areas of the codebase go unexplored. A high confirmation count alone is not proof of broad coverage.',
            approach:
                'Use sampling strategies such as random, balanced, unexplored, or regression-focused selection to rotate the signals under investigation and discover neglected risks.',
            value: 'Explore the code from new angles instead of endlessly reconfirming what your agent already knows how to spot.',
            description: 'With Smart Sampling, he uncovered risks the usual checklists missed.',
        },
        {
            id: 'landing-premium-private-signal-arsenal',
            useCaseId: 'private-signal-arsenal',
            index: '11',
            requiresPremium: true,
            title: 'Build a private arsenal',
            hook: 'Keep your preferred engineering checks in private Signal Sets.',
            challenge:
                'Public curated collections do not cover every team-specific review preference or recurring selection.',
            approach: 'Create owner-private Signal Sets containing selected IDs from the published Iron Bro catalog.',
            value: 'Maintain your own reusable collections without making them part of the public Signal Sets directory.',
            description: 'He assembled his favorite published engineering checks into private Signal Sets.',
        },
        {
            id: 'landing-premium-keep-his-secrets-safe',
            useCaseId: 'private-review-history',
            index: '09',
            requiresPremium: true,
            title: 'Keep his secrets safe',
            hook: 'Your review history should stay yours until you decide otherwise.',
            challenge:
                'Review sessions, historical findings, project context, statistics, and comparisons may contain sensitive engineering information that should not be visible to everyone.',
            approach:
                'Keep owned review sessions, their history, statistics, and comparisons private by default, and share them only when the owner explicitly chooses to do so.',
            value: 'Protect sensitive review history and comparisons while retaining control over what gets shared.',
            description:
                'He kept review sessions, history, statistics and comparisons private, unless he chose to share.',
        },
        {
            id: 'landing-premium-ci-review-results',
            useCaseId: 'ci-review-results',
            index: '12',
            requiresPremium: true,
            title: 'Bring power into CI',
            hook: 'Bring structured review results into your own CI checks.',
            challenge:
                'A conversational review is hard to use in an automated quality gate without structured results and controlled access.',
            approach:
                'Issue a scoped, read-only CI token for an owned review and fetch its machine-readable results. Your CI decides the score and coverage thresholds.',
            value: 'Use reported review observations in your own CI checks, without pretending Iron Bro certifies an entire repository.',
            description: 'He exposed machine-readable review results to his own CI quality gates.',
        },
    ],
} as const satisfies {
    freePreviews: readonly LandingUseCase[];
    premiumLegends: readonly LandingPremiumUseCase[];
};
