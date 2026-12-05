import type { UseCase } from './useCase.types';

/**
 * Human-facing use case catalog and detailed public /api/agents/use-cases JSON.
 * Landing-page marketing copy lives independently in landingUseCases.content.ts.
 * IDs (and tier assignments) are shared by meaning, not by copied prose.
 */
export const useCasesContent = {
    seo: {
        title: 'Use Cases — Iron Bro Signals',
        description:
            'Explore Free and Premium ways to use Iron Bro: context-aware engineering reviews, curated industry sources, saved profiles, private signal collections, statistics and CI integration.',
    },
    id: 'use-cases',
    topId: 'top',
    titleId: 'use-cases-title',
    eyebrow: 'Iron Bro Use Cases',
    title: { primary: 'Your magic', accent: 'cookbook' },
    intro: 'Explore creative recipes cooked up by Iron Bro & family.',
    items: [
        {
            id: 'no-review-brief',
            index: '01',
            requiresPremium: false,
            title: 'Vague Review Requests',
            hook: "A vague brief shouldn\'t produce a vague review.",
            challenge:
                'Not every repository owner understands the implementation well enough to write an expert-level code review brief. A vague instruction can leave the agent guessing which standards to apply.',
            approach:
                'Describe the project stack, architecture, and review context. Use those characteristics to retrieve a focused batch of relevant engineering signals and investigate the actual code.',
            value: 'Turn vague instructions into focused investigations of specific engineering problems.',
        },
        {
            id: 'living-review-knowledge',
            index: '02',
            requiresPremium: false,
            title: 'Stop reviewing from a fossil',
            hook: 'That review skill was brilliant. Six months ago.',
            challenge:
                'A static prompt or instruction file reflects what its author knew when they wrote it. It does not automatically evolve with engineering publications, review outcomes, or newly discovered problems.',
            approach:
                'Use an evolving catalog and curated signal sets rather than relying exclusively on frozen instructions. Revisit signals as their sources, descriptions, and practical evidence improve.',
            value: 'Keep your review questions grounded in knowledge that can be updated independently of the original prompt.',
        },
        {
            id: 'exploratory-review',
            index: '03',
            requiresPremium: true,
            title: 'Break out of the review loop',
            hook: 'Another review, the same familiar findings. Sound familiar?',
            challenge:
                'Repeating the same checklist can reinforce familiar findings while entire areas of the codebase go unexplored. A high confirmation count alone is not proof of broad coverage.',
            approach:
                'Use sampling strategies such as random, balanced, unexplored, or regression-focused selection to rotate the signals under investigation and discover neglected risks.',
            value: 'Explore the code from new angles instead of endlessly reconfirming what your agent already knows how to spot.',
        },
        {
            id: 'engineering-publications',
            index: '04',
            requiresPremium: false,
            title: 'Lack of Expertise',
            hook: "You shouldn't have to be an expert in everything.",
            challenge:
                'Specialized engineering knowledge is spread across books, standards, technical publications, and practical experience. You should not need to master every discipline to request a useful review.',
            approach:
                'Use the curated catalog and Signal Sets to bring relevant insights from engineering publications, books, standards, and community experience into the current codebase. Investigate each signal rather than accepting it as a universal rule.',
            value: 'Bring engineering knowledge from industry-leading publications, books, standards, and community experience into your codebase.',
        },
        {
            id: 'source-backed-review',
            index: '05',
            requiresPremium: false,
            title: 'Review by the book',
            hook: 'Request a review grounded in Clean Code—not vague recollections.',
            challenge:
                'An AI agent can confidently claim to apply Clean Code or recommend a "top 10" without checking a specific source. The resulting review can become a collection of vaguely remembered advice or invented rankings.',
            approach:
                'Find the relevant published Signal Set, such as one grounded in Clean Code, and retrieve its actual signal definitions and supporting citations. If asked for a top 10, select ten real catalog signals using explicit, available criteria, and disclose the ranking basis rather than inventing one. Investigate each signal in the context of the project.',
            value: "Give the human an inspectable review grounded in identified engineering sources and concrete signal specifications instead of the agent's improvised recollection.",
        },
        {
            id: 'trending-review-findings',
            index: '06',
            requiresPremium: true,
            title: 'Let the data pick the fight',
            hook: 'See the findings real reviews are uncovering—not just the latest advice online.',
            challenge:
                'Searching blogs and generic best-practice lists cannot tell you which problems other Iron Bros are actually finding. A popular tip is not necessarily an effective or relevant review signal.',
            approach:
                'Discover top findings by week, month, quarter, or year using aggregated real-world review outcomes. Build statistically informed signal selections for the relevant project context, with confirmed findings, false positives, and reporting volume visible alongside rankings.',
            value: 'Spend less time hunting for advice across the internet and more time investigating the problems real reviews are bringing to light.',
        },
        {
            id: 'repeatable-quality-reviews',
            index: '07',
            requiresPremium: true,
            title: 'Make improvement measurable',
            hook: '"Looks better" is not a reliable metric.',
            challenge:
                "If every AI review invents a new checklist, its score cannot reliably be compared with yesterday's. Shifting scope and criteria can look like progress even when the code has not improved.",
            approach:
                'Reuse a consistent signal selection, review profile, evaluation rules, and code scope. Compare findings and scores across review sessions, and deliberately separate fixed baselines from exploratory sampling.',
            value: 'Track changes in engineering quality with more reproducible reviews, rather than comparing arbitrary agent opinions.',
        },
        {
            id: 'ai-blind-spots',
            index: '08',
            requiresPremium: false,
            title: 'Unknown Unknowns',
            hook: "You can't ask about a risk you don't know exists.",
            challenge:
                'You cannot ask your agent to investigate a risk you have never heard of. Familiar review prompts and habitual agent checklists may leave important classes of problems unexplored.',
            approach:
                'Use relevant public engineering signals to investigate risks beyond your existing checklist. Have your agent verify their applicability to the codebase and follow the evidence. Premium Smart Sampling is not required.',
            value: "Explore engineering risks beyond your current knowledge and your agent's habitual review patterns.",
        },
        {
            id: 'private-review-history',
            index: '09',
            requiresPremium: true,
            title: 'Keep your review history private',
            hook: 'Your review history should stay yours until you decide otherwise.',
            challenge:
                'Review sessions, historical findings, project context, statistics, and comparisons may contain sensitive engineering information that should not be visible to everyone.',
            approach:
                'Keep owned review sessions, their history, statistics, and comparisons private by default, and share them only when the owner explicitly chooses to do so.',
            value: 'Protect sensitive review history and comparisons while retaining control over what gets shared.',
        },
        {
            id: 'remember-every-project',
            index: '10',
            requiresPremium: true,
            title: 'Remember every project',
            hook: 'Your project context should not need a hundred introductions.',
            challenge:
                'Re-entering the same filters and technology context for every review wastes effort and makes reviews inconsistent.',
            approach:
                'Save reusable private Review Profiles with project-context defaults, signal filters and optional selection preferences.',
            value: 'Start reviews from consistent saved defaults, while retaining control over each request.',
        },
        {
            id: 'private-signal-arsenal',
            index: '11',
            requiresPremium: true,
            title: 'Build a private arsenal',
            hook: 'Keep your preferred engineering checks in private Signal Sets.',
            challenge:
                'Public curated collections do not cover every team-specific review preference or recurring selection.',
            approach: 'Create owner-private Signal Sets containing selected IDs from the published Iron Bro catalog.',
            value: 'Maintain your own reusable collections without making them part of the public Signal Sets directory.',
        },
        {
            id: 'ci-review-results',
            index: '12',
            requiresPremium: true,
            title: 'Bring power into CI',
            hook: 'Bring structured review results into your own CI checks.',
            challenge:
                'A conversational review is hard to use in an automated quality gate without structured results and controlled access.',
            approach:
                'Issue a scoped, read-only CI token for an owned review and fetch its machine-readable results. Your CI decides the score and coverage thresholds.',
            value: 'Use reported review observations in your own CI checks, without pretending Iron Bro certifies an entire repository.',
        },
        {
            id: 'remain-unseen',
            index: '13',
            requiresPremium: true,
            title: 'Remain Unseen',
            hook: 'Retrieve signals without mandatory reporting.',
            challenge:
                'The Free workflow asks for a completed report before another signal batch. Sometimes the owner prefers not to report results at all.',
            approach:
                'Use Premium signal retrieval without the mandatory reporting gate. Voluntary reporting is still available with human consent.',
            value: 'Retrieve the next signal batch without being required to disclose review findings.',
        },
        {
            id: 'custom-signal-thresholds',
            index: '14',
            requiresPremium: true,
            title: 'Custom Signal Thresholds',
            hook: 'Less noise for your meatbag. More useful questions for Iron Bro.',
            challenge:
                'Your team has limited review time. Some checks repeatedly produce false positives, while others have stronger historical outcomes. A one-size-fits-all signal batch can spend attention on noise instead of the problems you want investigated.',
            approach:
                'With active Premium access, your authenticated agent can read the current owner policy using get_thresholds, then propose rules through set_thresholds with your approval. For example, require at least 20 recorded signal deliveries, cap an aggregate false-positive percentage where it is meaningful, and keep only signals within an approved performanceScore range. Rules use exact statistic buckets with integer counts or meaningful percentages, or numeric weight, rating and performanceScore values; combined rules and range bounds use AND. The policy filters individual signals in Premium retrieval, including eligible members of selected Signal Sets, but does not change a set or the public catalog. You can revise or clear the policy; Free retrieval remains unfiltered.',
            value:
                'Choose which engineering questions your Premium agent receives using your own evidence-based limits, without treating historical review scores as proof of defects in this repository. Reporting remains voluntary with consent; authenticated production MCP access is still under development.',
        },
    ],
    finale: {
        eyebrow: 'WHAT?!',
        title: 'AND OVER 9,000 MORE USE CASES',
        description: 'New project, new context, new questions. Your imagination is the bottleneck now.',
        isJoke: true,
    },
    action: { label: 'Turn your AI into Iron Bro', href: '/' },
} as const satisfies { items: readonly UseCase[] } & Record<string, unknown>;
