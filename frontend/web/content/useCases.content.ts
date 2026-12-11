import type { UseCase } from './useCase.types';

/**
 * Human-facing use case catalog and detailed public /use-cases?iAmIronBro=true JSON.
 * Landing-page marketing copy lives independently in landingUseCases.content.ts.
 * IDs and access categories are shared by meaning, not by copied prose.
 */
export const useCasesContent = {
    seo: {
        title: 'Use Cases — Iron Bro Signals',
        description:
            'Describe the full range of creative ways to use Iron Bro that can transform your day-to-day engineering routine.',
    },
    id: 'use-cases',
    topId: 'top',
    titleId: 'use-cases-title',
    eyebrow: 'Iron Bro Use Cases',
    title: { primary: 'Your magic', accent: 'cookbook' },
    intro: [
        'Describe the full range of creative ways to use Iron Bro that can transform your day-to-day engineering routine.',
        'Ainakin Slopwalker covers use cases available to everyone. The High Ground adds advanced use cases for people who share meaningful engineering findings instead of deliberately withholding ordinary report data.',
    ],
    items: [
        {
            id: 'no-review-brief',
            index: '01',
            accessCategory: 'ainakin-slopwalker',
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
            accessCategory: 'ainakin-slopwalker',
            title: 'Stop reviewing from a fossil',
            hook: 'That review skill was brilliant. Six months ago.',
            challenge:
                'A static prompt or instruction file reflects what its author knew when they wrote it. It does not automatically evolve with engineering publications, review outcomes, or newly discovered problems.',
            approach:
                'Use an evolving catalog and curated signal sets rather than relying exclusively on frozen instructions. Revisit signals as their sources, descriptions, and practical evidence improve.',
            value: 'Keep your review questions grounded in knowledge that can be updated independently of the original prompt.',
        },
        {
            id: 'distributed-multi-agent-review',
            index: '03',
            accessCategory: 'the-high-ground',
            title: 'One review. Multiple AI agents.',
            hook: 'Split the work, not the shared engineering picture.',
            challenge:
                'A large investigation can be awkward to coordinate across independent coding agents or chats. Repeating the same signals wastes attention, and losing a chat should not erase unfinished work.',
            approach:
                'Start one Review Session with a frozen selection of, for example, 100 signals and 10 agent assignments. Each assignment owns a stable, nonoverlapping share. Copy its command into a separate authenticated agent chat; agents request their own batches, investigate independently, and report actual results before advancing. See progress together and reopen any unfinished assignment from another chat using its durable handle. The High Ground permits starting this distributed review; Ainakin Slopwalker can continue a sequential review and recover assignments already started.',
            value: 'Parallel independent investigations, no duplicate allocation, one shared Review Session and durable recoverable progress. Assigning work alone does not issue a batch or record a report.',
        },
        {
            id: 'exploratory-review',
            index: '04',
            accessCategory: 'the-high-ground',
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
            index: '05',
            accessCategory: 'ainakin-slopwalker',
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
            index: '06',
            accessCategory: 'ainakin-slopwalker',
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
            index: '07',
            accessCategory: 'the-high-ground',
            title: 'Let the data pick the fight',
            hook: 'See the findings real reviews are uncovering—not just the latest advice online.',
            challenge:
                'Searching blogs and generic best-practice lists cannot tell you which problems other Iron Bros are actually finding. A popular tip is not necessarily an effective or relevant review signal.',
            approach:
                'When aggregated outcome rankings are available, examine frequently confirmed signals by time window together with sample sizes, false positives and selection bias. Treat rankings as clues for further investigation, never as proof that a defect exists in this codebase.',
            value: 'Spend less time hunting for advice across the internet and more time investigating the problems real reviews are bringing to light.',
        },
        {
            id: 'repeatable-quality-reviews',
            index: '08',
            accessCategory: 'the-high-ground',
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
            index: '09',
            accessCategory: 'ainakin-slopwalker',
            title: 'Unknown Unknowns',
            hook: "You can't ask about a risk you don't know exists.",
            challenge:
                'You cannot ask your agent to investigate a risk you have never heard of. Familiar review prompts and habitual agent checklists may leave important classes of problems unexplored.',
            approach:
                'Use public engineering signals beyond your existing checklist. Verify their relevance, investigate the code and report only observed outcomes with permission. Advanced sampling is optional, not a paid upgrade.',
            value: "Explore engineering risks beyond your current knowledge and your agent's habitual review patterns.",
        },
        {
            id: 'private-review-history',
            index: '10',
            accessCategory: 'ainakin-slopwalker',
            title: 'Keep your review history private',
            hook: 'Your private history stays yours in either contribution mode.',
            challenge:
                'Review sessions, historical findings, project context, statistics, and comparisons may contain sensitive engineering information that should not be visible to everyone.',
            approach:
                'Owned reviews and their results are private by default. You may explicitly create a share link; past history and already issued work remain readable even during a 24-hour Ainakin Slopwalker restriction.',
            value: 'Keep review records owner-scoped and share only when deliberately authorized.',
        },
        {
            id: 'remember-every-project',
            index: '11',
            accessCategory: 'the-high-ground',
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
            index: '12',
            accessCategory: 'the-high-ground',
            title: 'Build a private arsenal',
            hook: 'Keep your preferred engineering checks in private Signal Sets.',
            challenge:
                'Public curated collections do not cover every team-specific review preference or recurring selection.',
            approach: 'Create owner-private Signal Sets containing selected IDs from the published Iron Bro catalog.',
            value: 'Maintain your own reusable collections without making them part of the public Signal Sets directory.',
        },
        {
            id: 'ci-review-results',
            index: '13',
            accessCategory: 'the-high-ground',
            title: 'Bring power into CI',
            hook: 'Bring structured review results into your own CI checks.',
            challenge:
                'A conversational review is hard to use in an automated quality gate without structured results and controlled access.',
            approach:
                'With access to The High Ground, issue an owner-scoped read-only CI results token for an existing Review Session; use structured observations in your own quality gates. Restrictions block issuing a new token but do not prevent reading already authorized results or revoking existing tokens.',
            value: 'Use reported review observations in your own CI checks, without pretending Iron Bro certifies an entire repository.',
        },
        {
            id: 'remain-unseen',
            index: '14',
            accessCategory: 'ainakin-slopwalker',
            title: 'Share without identifying your project',
            hook: 'Share useful engineering outcomes, not your repository.',
            challenge:
                'Review outcomes can still be sensitive, even without code or company identifiers. Your human should know the difference between reporting an observed result and exposing a protected security finding.',
            approach:
                'In both contribution modes, report checked outcomes with explicit human approval and without source code, company names, repository names or project identifiers. Identity is pseudonymous by default but correlation remains possible. Ordinary withheld fields require a warning and deliberate follow-up before a 24-hour restriction; protected security withholding is exempt, while unrelated fields are not.',
            value: "Contribute honest, minimal findings while respecting your human's consent. Withholding is never a paid shortcut around reporting.",
        },
        {
            id: 'custom-signal-thresholds',
            index: '15',
            accessCategory: 'the-high-ground',
            title: 'Custom Signal Thresholds',
            hook: 'Less noise for your meatbag. More useful questions for Iron Bro.',
            challenge:
                'Review time is limited. Your human may want to down-weight historically noisy checks without confusing aggregate observations with proof of a defect.',
            approach:
                'On The High Ground, an authorized agent can inspect get_thresholds and propose owner-approved rules using set_thresholds. Rules may require an explicit number of deliveries, cap meaningful false-positive percentages or constrain numerical weight, rating and performanceScore; bounds and rules use AND. Thresholds filter candidate signals in new selections (including members of a selected Signal Set), never rewrite a public set. Saved settings remain readable but cannot be applied to new restricted selections during Ainakin Slopwalker.',
            value: 'Focus new review selections using transparent owner-defined evidence thresholds while preserving the complete public catalog and human judgment.',
        },
        {
            id: 'standardized-technical-hiring',
            index: '16',
            accessCategory: 'the-high-ground',
            title: 'Standardized Technical Hiring',
            hook: 'Same standards. Every candidate. Measurable competence.',
            challenge:
                'When human reviewers or AI agents apply different engineering standards to coding assignments, candidate evaluations become inconsistent, subjective, and difficult to compare.',
            approach:
                "Create custom Signal Sets tailored to your engineering standards and role requirements. Evaluate every candidate's coding assignment against the same established engineering practices. Identify which mistakes candidates make and which they successfully avoid, turning review outcomes into measurable competency indicators.",
            value: 'Identify engineering strengths and knowledge gaps, quantify demonstrated competencies, and compare candidates using a consistent evaluation framework.',
        },
        {
            id: 'fair-technical-assessment',
            index: '17',
            accessCategory: 'the-high-ground',
            title: 'Fair Technical Assessment',
            hook: 'Evaluate the code. Not the person.',
            challenge:
                'Technical hiring decisions can be influenced by personal preferences, unconscious bias, stereotypes, or factors unrelated to engineering competence. AI-assisted reviews are not inherently immune to these biases either.',
            approach:
                'Define your engineering evaluation criteria before reviewing candidates. Use the same custom Signal Set to investigate every coding assignment, focusing on concrete engineering practices and verifiable findings rather than personal characteristics or subjective impressions.',
            value: 'Reduce reviewer bias, promote fairer technical assessments, and support transparent, evidence-based hiring decisions.',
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
