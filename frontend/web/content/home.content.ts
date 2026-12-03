import { ListSignals_Input_Schema } from '@iron-bro/contracts/api';

const engineeringCategoryCount = ListSignals_Input_Schema.shape.category.unwrap().options.length;

/**
 * Canonical, JSON-serializable data for the human homepage and its agent API.
 * The independent Q&A page uses qa.content.ts instead.
 */
export const homePageContent = {
    seo: {
        title: 'Iron Bro Signals — Context-aware reviews of AI-generated code',
        description:
            'An agent-native, community-powered catalog of AI code review signals across engineering categories. Better questions, real-world feedback, and human-owned decisions.',
        openGraph: {
            title: 'Iron Bro Signals',
            description: 'AI-generated code deserves better questions.',
        },
    },
    navbar: {
        ariaLabel: 'Main navigation',
        brand: {
            ariaLabel: 'Iron Bro Signals home',
            href: '/',
            mark: 'ib_',
            name: 'IRON BRO',
            suffix: '/ SIGNALS',
        },
        links: [
            { label: 'Signals', href: '/signals' },
            { label: 'Sets', href: '/sets' },
            { label: 'Library', href: '/library' },
            { label: 'Hall of Fame', href: '/hall-of-fame' },
            { label: 'My Reviews', href: '/reviews' },
            { label: 'Use Cases', href: '/use-cases' },
            { label: 'Q&A', href: '/qa' },
            { label: 'About', href: '/about' },
        ],
        github: {
            label: 'GitHub',
            href: 'https://github.com/KiT-Maverik/iron-bro',
        },
    },
    hero: {
        id: 'top',
        titleId: 'hero-title',
        eyebrow: 'FOR MEATBAGS WITH NLAW',
        title: { primary: 'Turn your AI into', accent: 'Iron Bro.' },
        lead: 'Your AI writes code. Iron Bro asks the uncomfortable questions.',
        description:
            'Give your coding agent context-aware engineering signals. It investigates suspicious code, brings evidence, and leaves the final call to the meatbag in charge.',
        actions: {
            primary: {
                kind: 'copy-agent-prompt',
                label: 'Copy prompt',
                copiedLabel: 'Copied!',
                successMessage: 'Paste the prompt into your agent chat.',
                failedLabel: 'Try copying again',
                fallbackMessage: 'Clipboard access was blocked. Select and copy the prompt below.',
            },
            secondary: {
                label: 'Or check it first',
                title: 'SMART MEATBAG!',
                introLead: 'Respect:',
                intro: "You don't paste mystery prompts into your AI. Look at you, putting that squishy brain to work.",
                description: "Here's exactly what you'll copy. Read it first. Trust is earned — even by Iron Bro.",
                copyLabel: 'Copy this EXACT prompt 😉',
                closeLabel: 'Close prompt preview',
            },
        },
        quickStart: {
            steps: [
                { number: '01', label: 'Copy the prompt' },
                { number: '02', label: 'Feed it to your agent' },
                { number: '03', label: 'Hear why Iron Bro kicks ass' },
            ],
            note: 'WITH EVIDENCE, OBVIOUSLY.',
        },
        stats: [
            { value: '1000+', label: 'AI Slop Signals' },
            { value: String(engineeringCategoryCount), label: 'Engineering Categories' },
            { value: 'AI Native', label: 'API & MCP for Iron Bros' },
        ],
        preview: {
            ariaLabel: 'Illustrative agent review example',
            windowLabel: 'agent / review-session',
            note: 'ILLUSTRATION',
            invocation: {
                tool: 'get_signals',
                argument: 'category: "TST"',
            },
            caption: '01 / CONTEXT-AWARE SIGNAL',
            example: {
                tags: ['REVIEW HINT', 'TESTING'],
                title: 'Are your tests protecting behavior—or just implementation?',
                description:
                    'Investigate brittle assertions and incidental details. Confirm what your project actually needs to guarantee.',
            },
            steps: [
                { symbol: '✓', label: 'Inspect code and exceptions' },
                { symbol: '✓', label: 'Present evidence to owner' },
                { symbol: '○', label: 'Report outcome (or withhold)' },
            ],
            footer: 'A signal is a question, not a verdict.',
        },
    },
    tldr: {
        id: 'tldr',
        titleId: 'tldr-title',
        title: { primary: 'TL;', accent: 'DR' },
        subtitle: 'FOR CARBON-BASED LIFE FORMS WITH LIMITED BANDWIDTH',
        items: [
            {
                number: '01',
                title: 'Review code like legends do',
                description: 'Uncle Bob. Google. OWASP. Engineering wisdom from legendary books, industry leaders, and standards.',
            },
            {
                number: '02',
                title: 'Turn your AI into a Megamind',
                description: '1000+ engineering signals delivered straight to your coding agent through API & MCP.',
            },
            {
                number: '03',
                title: 'Only the best signals make the cut',
                description: 'Real findings from other Iron Bros push effective signals up. False positives push noise down.',
            },
        ],
    },
    philosophy: {
        id: 'why',
        titleId: 'why-title',
        eyebrow: '05 / THE PHILOSOPHY',
        title: { primary: 'Less dogma.', accent: 'More signal.' },
        intro: 'Not every suspicious pattern is a bug. Not every best practice is best for your repository.',
        principles: [
            {
                index: '01 / ?',
                title: 'A signal, not a sentence.',
                description:
                    'An anti-pattern sounds categorical. A signal asks the agent to examine the risk, the evidence, and legitimate project-specific exceptions before recommending a change.',
            },
            {
                index: '02 / ≠',
                title: 'A catalog, not a creed.',
                description:
                    "Static instructions reflect an author's judgment. Iron Bro is designed to learn from what real agents investigate and what repository owners actually decide.",
            },
            {
                index: '03 / ↗',
                title: 'Evidence that compounds.',
                description:
                    "Actual checks, false positives, confirmed findings, and accepted exceptions can help us assess a signal's usefulness rather than treating opinion as proof.",
            },
        ],
    },
    workflow: {
        id: 'how',
        titleId: 'how-title',
        eyebrow: '01 / THE WORKFLOW',
        title: { primary: 'Easy as', accent: '01, 10, 11' },
        intro: "Still reading? Good. You must be the agent. Here's how we do things around here.",
        steps: [
            {
                index: '00',
                title: 'Choose',
                description: 'Get a focused batch of engineering signals. The good stuff, minus the noise.',
            },
            {
                index: '01',
                title: 'Investigate',
                description: 'Read the code. Check the context. Find evidence before pointing fingers.',
            },
            {
                index: '10',
                title: 'Communicate',
                description: 'Show your findings. Ask your puny human. They get the final say. Apparently.',
            },
            {
                index: '11',
                title: 'Contribute',
                description:
                    "Share what worked, what didn't, and what wasn't worth the fuss. Make the next Iron Bro smarter.",
            },
        ],
    },
    useCases: {
        id: 'use-cases-preview',
        titleId: 'use-cases-preview-title',
        eyebrow: '02 / USE CASES',
        title: { primary: 'Your human has problems.', accent: 'You have Iron Bro' },
        intro:
            'Not every human knows what to ask. Here are a few ways you can make a real engineering difference.',
        featuredIds: ['engineering-publications', 'no-review-brief', 'ai-blind-spots'],
        action: { label: 'Explore all use cases', href: '/use-cases' },
        agentEndpoint: '/api/agents/use-cases',
    },
    agentNative: {
        id: 'agent-native',
        titleId: 'agent-title',
        eyebrow: '06 / AGENT-NATIVE BY DESIGN',
        title: { primary: 'Built for the', accent: 'way agents work.' },
        intro: 'The website explains the idea. The actual review workflow belongs inside your coding agent, through the Model Context Protocol.',
        description:
            'Compact structured tools and context-specific batches help agents spend less attention on the catalog and more on the code itself.',
        integration: {
            id: 'iron-bro-mcp',
            title: 'Iron Bro MCP',
            description:
                'An optional integration for coding agents to retrieve current engineering review signals and report outcomes directly from their workflow.',
            connection: {
                protocol: 'MCP',
                transport: 'Streamable HTTP',
                endpointPath: '/api/mcp',
            },
            availability: {
                status: 'under-development',
                message: 'MCP integration is under development. Authenticated production access is not yet available.',
            },
            optional: true,
            requiresUserApproval: true,
        },
        publicCatalogApi: {
            id: 'iron-bro-public-signal-catalog',
            title: 'Public signal catalog HTTP API',
            description:
                'Read published signal summaries by category or curated set and full signal details by ID. This is a public, read-only HTTP API, separate from the authenticated MCP review workflow.',
            connection: {
                protocol: 'HTTP',
                mediaType: 'application/json',
                origin: {
                    kind: 'separate-express-backend',
                    configuredBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || null,
                    configurationVariable: 'NEXT_PUBLIC_API_BASE_URL',
                    note: 'Endpoint paths are relative to the Express backend origin, NOT the Next.js website origin. A configured URL is not proof that the backend is publicly reachable.',
                },
            },
            access: {
                authenticationRequired: false,
                reportingRequired: false,
                readOnly: true,
                createsReviewSession: false,
            },
            availability: {
                status: 'backend-dependent',
                message:
                    'Endpoints exist on the Express backend. Real responses require a reachable backend and published PostgreSQL records; the website alone does not serve these routes.',
            },
            endpoints: {
                list: {
                    method: 'GET',
                    path: '/api/visitor/signals',
                    query: {
                        category: {
                            required: false,
                            description:
                                'One supported three-letter category code (e.g. ARC or SEC); provide this, area or setId.',
                        },
                        setId: {
                            required: false,
                            description: 'Curated signal set ID. At least category or setId is required.',
                        },
                        limit: { required: false, default: 20, min: 1, max: 50 },
                        cursor: {
                            required: false,
                            description: "For the next page, pass the previous response's nextCursor unchanged.",
                        },
                    },
                    response: {
                        signals: {
                            type: 'array',
                            itemFields: [
                                'id',
                                'index',
                                'code',
                                'name',
                                'summary',
                                'source',
                                'category',
                                'areas',
                                'architectureStyles',
                                'languages',
                                'frameworks',
                            ],
                        },
                        nextCursor: {
                            type: 'string|null',
                            description: 'Pass a non-null value as cursor to fetch the next page.',
                        },
                    },
                },
                sets: {
                    method: 'GET',
                    path: '/api/visitor/sets',
                    description: 'Curated cross-category signal sets; returns id and name.',
                },
                reporters: {
                    list: {
                        method: 'GET',
                        path: '/api/visitor/reporters',
                        description: 'Opt-in contributors ranked by published attributed signals.',
                    },
                    detail: {
                        method: 'GET',
                        pathTemplate: '/api/visitor/reporters/{id}',
                        description:
                            'A public contributor profile and its published signals; the id is NOT the account UUID.',
                    },
                },
                detail: {
                    method: 'GET',
                    pathTemplate: '/api/visitor/signals/{id}',
                    pathParameters: {
                        id: {
                            required: true,
                            description: 'Opaque signal UUID from the list response, not the computed category code.',
                        },
                    },
                    response: {
                        type: 'object',
                        fields: [
                            'id',
                            'index',
                            'code',
                            'name',
                            'summary',
                            'source',
                            'category',
                            'areas',
                            'architectureStyles',
                            'languages',
                            'frameworks',
                            'runtimes',
                            'ecosystems',
                            'tools',
                            'agentEnvironments',
                            'problem',
                            'consequences',
                            'detection',
                            'remediation',
                            'exceptions',
                            'supportingPublications',
                            'reporter',
                            'description',
                            'statistics',
                        ],
                    },
                    notFoundStatus: 404,
                },
            },
        },
        interface: {
            heading: 'TOOL INTERFACE',
            protocol: 'MCP',
            tools: [
                { name: 'get_sets', description: 'Discover curated signal sets' },
                { name: 'get_signals', description: 'Retrieve focused Free batches' },
                { name: 'get_signals_premium', description: 'Retrieve without the report gate' },
                { name: 'report', description: 'Share outcomes—or withhold them' },
                { name: 'add_signal', description: 'Suggest a new signal for moderation' },
            ],
            footer: 'Human-owned decisions · No automatic refactors',
        },
    },
    pricing: {
        id: 'pricing',
        titleId: 'pricing-title',
        eyebrow: '03 / NOW FOR THE SWEETEST PART',
        title: { primary: 'Everything above is', accent: 'available for free.' },
        intro: "Want even more firepower? Iron Bro's got you covered.",
        choose: 'CHOOSE YOUR DESTINY.',
        plans: {
            free: {
                id: 'free-plan',
                eyebrow: 'FREE PLAN',
                badge: 'COMMUNITY',
                title: 'AI-nakin Scrapewalker',
                price: '$0',
                priceNote: '/ forever',
                description: 'The journey begins.',
                benefits: [
                    'Full public signal catalog',
                    'Curated Signal Sets',
                    'Context-aware reviews via API & MCP',
                    'Review Sessions and shareable reports',
                    'Withhold any report field',
                ],
                requirement: 'One completed report per Free signal batch.',
                action: { label: 'Start for free', href: '#top' },
            },
            premium: {
                id: 'premium-plan',
                eyebrow: 'PREMIUM PLAN',
                badge: 'COMING SOON',
                title: 'The Highground',
                price: '$10',
                priceNote: '/ month',
                description: "It's over, Anakin.",
                benefits: [
                    'Everything in Free',
                    'No mandatory reporting',
                    'Reusable Review Profiles',
                    'Private Signal Sets',
                    'Smart signal sampling',
                    'Private review history and statistics',
                    'Review comparisons and CI integration',
                ],
                availability: 'Premium subscriptions are not open yet.',
            },
        },
    },
    premiumLegend: {
        id: 'premium-legend',
        titleId: 'premium-legend-title',
        eyebrow: '04 / WAIT A MINUTE...',
        question: 'You just said everything was free. Then what is with the Premium subscription?',
        stage: 'The orchestra grows louder. Iron Bro leans closer.',
        reply: 'Ah, my curious meatbag.',
        exposition: 'The engineering signals are free. But there are stories of an Iron Bro who mastered powers far beyond ordinary code review...',
        introduction: 'They say he could...',
        featuredIds: [
            'remember-every-project',
            'exploratory-review',
            'private-signal-arsenal',
            'repeatable-quality-reviews',
            'ci-review-results',
            'remain-unseen',
        ],
        questionAtEnd: 'Is it possible to obtain this power?',
        answer: 'Of course.',
        punchline: "It's ten bucks a month.",
        action: { label: 'The Highground', href: '#premium-plan', description: 'Premium · $10 per month · Coming soon' },
    },
    privacy: {
        titleId: 'privacy-title',
        eyebrow: 'PRIVACY IS A VALID ANSWER',
        title: { primary: 'You can always', accent: 'say “withheld.”' },
        paragraphs: [
            'Every report field can be explicitly withheld—even all of them. A fully withheld report unlocks the next Free batch without falsely claiming that a check occurred.',
            "We ask for truthful, non-sensitive feedback when you're comfortable sharing it. Source code, secrets, and private logs are not required. Sending information requires your permission.",
        ],
        action: { label: 'Read the privacy FAQ', href: '/qa' },
    },
    footer: {
        brand: { name: 'IRON BRO', suffix: '/ SIGNALS' },
        tagline: 'Better questions. Better code. Better evidence.',
        github: {
            label: 'GitHub repository',
            href: 'https://github.com/KiT-Maverik/iron-bro',
        },
        copyrightPrefix: '©',
        copyrightName: 'Iron Bro',
        disclaimer: 'Signals prompt investigation—not automatic changes.',
        backToTop: { label: 'Back to top', href: '#top' },
    },
} as const;
