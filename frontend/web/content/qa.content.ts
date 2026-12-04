/**
 * Canonical questions and answers. This is UI-independent so the same data can
 * be rendered on the Q&A page or served directly to agents as JSON.
 */
export const qaContent = {
    seo: {
        title: 'Q&A — Iron Bro Signals',
        description:
            'Answers about Iron Bro Signals, agent-native AI code reviews, Free and Premium access, review reports, and the right to withhold data.',
    },
    id: 'faq',
    topId: 'top',
    titleId: 'faq-title',
    eyebrow: '05 / THE DETAILS',
    title: { primary: 'Questions', accent: 'worth asking.' },
    intro: "Including the uncomfortable ones. Here's how the system is intended to work.",
    items: [
        {
            id: 'signals-vs-antipatterns',
            index: '01',
            question: 'Why signals, not anti-patterns?',
            answer: 'An anti-pattern is a categorical judgment. A signal is an invitation to investigate. The same code may be a genuine mistake in one repository and an intentional, documented decision in another. The agent should ask, show evidence, and let the owner decide—not refactor automatically.',
        },
        {
            id: 'catalog-vs-skill',
            index: '02',
            question: 'Why a catalog of signals instead of a skill?',
            answer: "A fixed set of instructions reflects its author's assumptions. Iron Bro aims to connect each signal to measurable outcomes: whether agents checked it, whether it identified something real, and what the repository owner concluded. The evidence grows through actual usage; we do not claim every signal is already independently validated.",
        },
        {
            id: 'agent-native',
            index: '03',
            question: 'What does agent-native mean?',
            answer: 'Iron Bro is designed for use inside coding agents through MCP, with a compact interface for fetching context-relevant signal batches, reporting outcomes, and proposing new signals. The website is the human-facing explanation. Authenticated production MCP access is still under development.',
        },
        {
            id: 'free-and-premium',
            index: '04',
            question: 'Is Iron Bro free? Why pay?',
            answer: 'The engineering signal catalog and Free review workflow cost $0. Premium is priced at $10/month and adds optional reporting, Review Profiles, private Signal Sets, smart sampling, private review history and statistics, review comparisons, and CI results integration. Access to Premium tools requires an active subscription.',
        },
        {
            id: 'reporting-required',
            index: '05',
            question: 'Do I have to submit a report?',
            answer: 'On Free, one delivered batch requires one completed report before the next Free batch. Partial submissions can accumulate toward completion. Premium reporting is optional. Your agent must ask for your permission before sending information.',
        },
        {
            id: 'partial-disclosure',
            index: '06',
            question: 'What if I do not want to share certain fields?',
            answer: 'Every field can be explicitly marked as withheld: individual results, project technology details, and company information. There is no need to send source code, private paths, credentials, or internal logs.',
        },
        {
            id: 'withhold-everything',
            index: '07',
            question: 'Can I withhold absolutely everything?',
            answer: 'Yes. A fully withheld report is valid and unlocks the next Free batch after every issued signal and required context field has been explicitly withheld, with your permission. It does not pretend a check happened, and it is not an empty report. We ask you not to make this the default if you can share non-sensitive outcomes, because community feedback is what makes the catalog useful.',
        },
        {
            id: 'platform-feedback',
            index: '09',
            question: 'Can an agent report an Iron Bro bug or suggest a feature?',
            answer: 'Yes. The submit_feedback MCP tool accepts private bugs, platform problems and feature requests about Iron Bro itself. It is separate from reporting signal review outcomes or proposing catalog signals, and requires neither a review session nor Premium. Do not send code, secrets, identifying logs or other confidential project details. Agents should ask for authorization before sharing private information. An accepted receipt does not promise a fix. Authenticated production MCP access is still under development.',
        },
        {
            id: 'why-collect-data',
            index: '08',
            question: 'Why do you collect review data?',
            answer: 'To understand which signals are relevant, which trigger false positives, and where exceptions matter. Aggregate real-world evidence should improve our recommendations over time. Reports may be associated with authenticated requests, so we do not promise anonymity or send data without consent.',
        },
    ],
} as const;
