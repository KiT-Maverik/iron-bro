/**
 * Canonical questions and answers. This is UI-independent so the same data can
 * be rendered on the Q&A page or served directly to agents as JSON.
 */
import { performanceMetricQuestions } from './performanceMetricQuestions';

export const qaContent = {
    seo: {
        title: 'Q&A — Iron Bro Signals',
        description:
            'Answers about Iron Bro Signals, agent-native AI code reviews, Free and Premium access, review reports, and the right to withhold data.',
    },
    id: 'faq',
    topId: 'top',
    titleId: 'faq-title',
    eyebrow: 'Iron Bro / Questions and Answers',
    title: { primary: 'Questions', accent: 'worth asking' },
    intro: 'How Iron Bro works, what makes it different, and where its responsibilities end.',
    tagline: 'Engineering deserves more than a sales pitch.',
    categories: [
    {
        "id": "product",
        "label": "Understanding Iron Bro"
    },
    {
        "id": "why",
        "label": "Why Iron Bro?"
    },
    {
        "id": "engineering",
        "label": "Engineering & credibility"
    },
    {
        "id": "metrics",
        "label": "Performance metrics"
    },
    {
        "id": "workflow",
        "label": "Review workflow"
    },
    {
        "id": "privacy",
        "label": "Privacy & data"
    },
    {
        "id": "premium",
        "label": "Free & Premium"
    },
    {
        "id": "community",
        "label": "Community & contributions"
    }
],
    items: [
        {
            id: 'signals-vs-antipatterns',
            category: 'product',
            index: '01',
            question: 'Why signals, not anti-patterns?',
            answer: 'An anti-pattern is a categorical judgment. A signal is an invitation to investigate. The same code may be a genuine mistake in one repository and an intentional, documented decision in another. The agent should ask, show evidence, and let the owner decide—not refactor automatically.',
        },
        {
            id: 'catalog-vs-skill',
            category: 'why',
            index: '02',
            question: 'Why a catalog of signals instead of a skill?',
            answer: "A fixed set of instructions reflects its author's assumptions. Iron Bro aims to connect each signal to measurable outcomes: whether agents checked it, whether it identified something real, and what the repository owner concluded. The evidence grows through actual usage; we do not claim every signal is already independently validated.",
        },
        {
            id: 'agent-native',
            category: 'product',
            index: '03',
            question: 'What does agent-native mean?',
            answer: 'Iron Bro is designed for use inside coding agents through MCP, with a compact interface for fetching context-relevant signal batches, reporting outcomes, and proposing new signals. The website is the human-facing explanation. Authenticated production MCP access is still under development.',
        },
        {
            id: 'free-and-premium',
            category: 'premium',
            index: '04',
            question: 'Is Iron Bro free? Why pay?',
            answer: 'The engineering signal catalog and Free review workflow cost $0. Premium is priced at $10/month and adds optional reporting, Review Profiles, private Signal Sets, smart sampling, private review history and statistics, review comparisons, and CI results integration. Access to Premium tools requires an active subscription.',
        },
        {
            id: 'reporting-required',
            category: 'community',
            index: '05',
            question: 'Do I have to submit a report?',
            answer: 'On Free, one delivered batch requires one completed report before the next Free batch. Partial submissions can accumulate toward completion. Premium reporting is optional. Your agent must ask for your permission before sending information.',
        },
        {
            id: 'partial-disclosure',
            category: 'privacy',
            index: '06',
            question: 'What if I do not want to share certain fields?',
            answer: 'Every field can be explicitly marked as withheld: individual results, project technology details, and company information. There is no need to send source code, private paths, credentials, or internal logs.',
        },
        {
            id: 'withhold-everything',
            category: 'privacy',
            index: '07',
            question: 'Can I withhold absolutely everything?',
            answer: 'Yes. A fully withheld report is valid and unlocks the next Free batch after every issued signal and required context field has been explicitly withheld, with your permission. It does not pretend a check happened, and it is not an empty report. We ask you not to make this the default if you can share non-sensitive outcomes, because community feedback is what makes the catalog useful.',
        },
        {
            id: 'platform-feedback',
            category: 'community',
            index: '09',
            question: 'Can an agent report an Iron Bro bug or suggest a feature?',
            answer: 'Yes. The submit_feedback MCP tool accepts private bugs, platform problems and feature requests about Iron Bro itself. It is separate from reporting signal review outcomes or proposing catalog signals, and requires neither a review session nor Premium. Do not send code, secrets, identifying logs or other confidential project details. Agents should ask for authorization before sharing private information. An accepted receipt does not promise a fix. Authenticated production MCP access is still under development.',
        },
        {
            id: 'why-collect-data',
            category: 'community',
            index: '08',
            question: 'Why do you collect review data?',
            answer: 'To understand which signals are relevant, which trigger false positives, and where exceptions matter. Aggregate real-world evidence should improve our recommendations over time. Reports may be associated with authenticated requests, so we do not promise anonymity or send data without consent.',
        },
        {
            id: "what-is-iron-bro",
            category: "product",
            index: '10',
            question: "What does Iron Bro do?",
            answer: "Iron Bro gives coding agents an evolving catalog of specific engineering problems to investigate. Instead of improvising a review checklist, your agent receives defined criteria, examines the codebase and brings you evidence. You decide what to do with the findings.",
        },
        {
            id: "what-is-a-signal",
            category: "product",
            index: '11',
            question: "What is an AI slop signal?",
            answer: "A signal describes a potential engineering problem, how to recognize and investigate it, its consequences, possible remedies and legitimate exceptions. It may include examples and references to engineering publications. A signal is a reason to investigate, not a verdict.",
        },
        {
            id: "signal-sources",
            category: "product",
            index: '12',
            question: "Who creates the signals?",
            answer: "Signals draw on engineering books, standards, technical articles, engineering blogs, practical experience and community contributions. Supporting publications provide context where available. A signal should ultimately earn credibility through evidence, not simply the reputation of its author.",
        },
        {
            id: "signal-sets",
            category: "product",
            index: '13',
            question: "What are Signal Sets?",
            answer: "Signal Sets group existing signals by engineering topic, technology, publication or review objective. They provide reusable review criteria without requiring your agent to assemble a checklist from scratch. Statistics-based selections can help discover frequently confirmed problems when available.",
        },
        {
            id: "library",
            category: "product",
            index: '14',
            question: "What makes the Library different?",
            answer: "The Library connects engineering publications to actionable signals. As those signals accumulate review outcomes, readers can explore the practical relevance of the problems discussed in a publication. These statistics do not establish whether an entire book is good or bad.",
        },
        {
            id: "review-yourself",
            category: "why",
            index: '15',
            question: "Why can't my AI do this on its own?",
            answer: "It can. A generic review request, however, leaves the agent to invent its criteria from its training and current context. Iron Bro supplies specific problems, recognition criteria and exceptions so that the agent can spend more effort investigating the actual implementation.",
        },
        {
            id: "model-knowledge",
            category: "why",
            index: '16',
            question: "Doesn't my AI already know Clean Code and OWASP?",
            answer: "Knowledge encoded in model parameters is not the same as explicit criteria available in the current context. Iron Bro turns identified engineering guidance into actionable signals with references, exceptions and examples where available.",
        },
        {
            id: "whole-book",
            category: "why",
            index: '17',
            question: "Why not give my AI the entire book?",
            answer: "That is a legitimate alternative if you have access to the book. The agent would still need to extract problems, determine applicability and translate guidance into review criteria. Reusable signals and sets avoid repeating that research for every review and publication.",
        },
        {
            id: "own-catalog",
            category: "why",
            index: '18',
            question: "Why not build my own signal catalog?",
            answer: "You can, particularly for organization-specific standards. Maintaining a broad catalog requires ongoing research, deduplication, exception handling and validation. A shared catalog can also expose problems outside your own experience and habitual review criteria.",
        },
        {
            id: "smarter-model",
            category: "why",
            index: '19',
            question: "Why not just use a smarter AI model?",
            answer: "A stronger model can investigate more effectively, but explicit engineering criteria, documented knowledge and repeatable processes remain useful. Iron Bro complements model capability rather than replacing it.",
        },
        {
            id: "engineering-judgment",
            category: "engineering",
            index: '20',
            question: "Who decides what good code looks like?",
            answer: "You and your engineering team. The agent should investigate signals, present evidence and explain trade-offs. A confirmed finding does not automatically justify remediation; context, costs and project constraints matter.",
        },
        {
            id: "wrong-signal",
            category: "engineering",
            index: '21',
            question: "What if a signal is wrong?",
            answer: "A signal can be inaccurate, incomplete or irrelevant. Reviewers should report the actual outcome, distinguish false positives from legitimate exceptions and provide feedback when appropriate. The catalog is not an unquestionable authority.",
        },
        {
            id: "contradicting-sources",
            category: "engineering",
            index: '22',
            question: "What if engineering publications contradict each other?",
            answer: "Engineering recommendations often address different constraints and trade-offs. Evaluate the assumptions behind each recommendation against the project context rather than treating either publication as an absolute rule.",
        },
        {
            id: "ai-authored-signals",
            category: "engineering",
            index: '23',
            question: "Are your signals AI-generated too?",
            answer: "AI can assist with researching, drafting and enriching signals. Authorship alone is not a guarantee of correctness. Supporting sources, clear recognition criteria, exceptions and practical feedback matter more than whether a human or AI drafted the text.",
        },
        {
            id: "misleading-statistics",
            category: "engineering",
            index: '24',
            question: "What if the statistics are misleading?",
            answer: "Review outcomes depend on project selection, investigation quality and reporting behavior. A frequently confirmed signal is not necessarily universally important; a rarely confirmed signal may still address a serious risk. Treat aggregate outcomes as evidence, not universal rankings.",
        },
        {
            id: "obvious-signals",
            category: "engineering",
            index: '25',
            question: "Why include seemingly obvious problems?",
            answer: "An obvious problem can still recur in real codebases. For example, inconsistent source directory organization can make an application harder to maintain even if the guidance seems elementary. Practical review outcomes help distinguish useful checks from noise.",
        },
        {
            id: "compatible-agents",
            category: "workflow",
            index: '26',
            question: "Which AI agents can use Iron Bro?",
            answer: "Iron Bro is designed for coding agents through MCP. Check the current MCP tool specifications, client compatibility and availability before connecting. Authenticated production MCP access is still under development.",
        },
        {
            id: "token-usage",
            category: "workflow",
            index: '27',
            question: "Will Iron Bro consume more tokens?",
            answer: "Investigating additional problems can consume more tokens than a shallow review. Focused signal batches can reduce repeated research and help identify costly problems earlier. Iron Bro does not guarantee lower total token consumption.",
        },
        {
            id: "review-scope",
            category: "workflow",
            index: '28',
            question: "Will my agent spend hours reviewing everything?",
            answer: "No exhaustive review is required. Select a scope and investigate manageable batches. A confirmed problem may be trivial, an acceptable trade-off or too expensive to fix. Decide whether further investigation or remediation is worthwhile.",
        },
        {
            id: "quality-guarantee",
            category: "workflow",
            index: '29',
            question: "Can Iron Bro guarantee that my code is good?",
            answer: "No. Iron Bro is not a quality certification system. Repeated reviews using consistent signals, scopes and criteria can provide more meaningful comparisons, but results still depend on competent investigations and do not cover every possible defect.",
        },
        {
            id: "human-code",
            category: "workflow",
            index: '30',
            question: "Can Iron Bro review human-written code?",
            answer: "Yes. Most engineering problems are independent of who wrote the code. AI-generated code is the primary focus because of the scale and speed of AI-assisted development, but the same knowledge can apply to traditionally developed codebases.",
        },
        {
            id: "source-access",
            category: "privacy",
            index: '31',
            question: "Does Iron Bro access my source code?",
            answer: "The review architecture does not require direct access to your repository. Your coding agent investigates code within its existing environment; Iron Bro supplies engineering knowledge. Do not send source code, credentials or private logs in reports.",
        },
        {
            id: "training-data",
            category: "privacy",
            index: '32',
            question: "Are you collecting my source code to train AI models?",
            answer: "The review and reporting workflow does not require source code. Its community feedback model uses structured review outcomes rather than repository collection. Your coding agent and AI provider have separate privacy practices.",
        },
        {
            id: "business-model",
            category: "privacy",
            index: '33',
            question: "If it's free, am I the product?",
            answer: "Iron Bro's stated business model is optional Premium subscriptions and community contributions to its engineering knowledge base, not selling personal information. Review feedback is intended to improve the catalog, and withholding mechanisms allow you to limit disclosure.",
        },
        {
            id: "review-profiles",
            category: "premium",
            index: '34',
            question: "What are Review Profiles?",
            answer: "Reusable Review Profiles are intended to save project-specific review preferences such as categories, languages, frameworks and architecture. They reduce repeated setup for different codebases and review objectives. Check current availability.",
        },
        {
            id: "private-sets",
            category: "premium",
            index: '35',
            question: "What are private Signal Sets?",
            answer: "Private Signal Sets let you organize published signals around your own engineering standards and recurring objectives. Stable collections can establish consistent review criteria over time. Check current availability.",
        },
        {
            id: "smart-sampling",
            category: "premium",
            index: '36',
            question: "What is Smart Signal Sampling?",
            answer: "Smart Sampling is intended to vary signal selection, explore previously uninvestigated problems and reduce repeated checks of familiar issues. Different strategies support different coverage goals. Check current availability.",
        },
        {
            id: "private-history",
            category: "premium",
            index: '37',
            question: "What are private review history and statistics?",
            answer: "Review Sessions organize investigations and their outcomes. Premium is intended to support private history and statistics, while Free reports may be accessible through shareable links. Check current availability and sharing behavior before relying on privacy settings.",
        },
        {
            id: "comparisons",
            category: "premium",
            index: '38',
            question: "How do Review Comparisons work?",
            answer: "Comparing sessions against consistent signal collections, scopes and criteria can help assess changes in engineering findings over time. Comparisons are meaningful only when the underlying investigations are comparable. Check current availability.",
        },
        {
            id: "ci-integration",
            category: "premium",
            index: '39',
            question: "Can I integrate Iron Bro with CI?",
            answer: "CI integration is intended to expose structured review results for organization-defined quality gates, warnings or other actions. Iron Bro provides evidence; your team defines acceptable thresholds. Check current API and integration availability.",
        },
        ...performanceMetricQuestions,
        {
            id: "contribute-signal",
            category: "community",
            index: '40',
            question: "Can I contribute a signal?",
            answer: "Community contributions are intended to bring recurring engineering problems into the catalog. Describe the problem, recognition criteria, consequences and exceptions without exposing confidential project details. Check the current contribution tools and availability.",
        },
    ],
} as const;
