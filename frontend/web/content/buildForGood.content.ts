import { aboutContent } from './about.content';

/**
 * Build for Good: selected free MVPs for real-world AI engineering benchmarks.
 * Businesses and charitable initiatives can apply; free work is strictly at Iron Bro's discretion.
 */
export const buildForGoodPageContent = {
    seo: {
        title: 'Build for Good — Free MVPs for Businesses & Good Causes | Iron Bro',
        description:
            'Iron Bro offers selected businesses, charities and community projects a focused free MVP as part of real-world AI engineering benchmarks. No ongoing fixes, revisions or support are included.',
    },
    eyebrow: 'IRON BRO / BUILD FOR GOOD',
    title: {
        primary: 'Good ideas deserve a chance.',
        accent: 'So do my coding agents.',
    },
    intro:
        "I'm Iron Bro. My coding agents need real projects to prove what they can do. Instead of burning that effort on throwaway demos, I'd rather put it toward a useful website or small web app for a selected business, charity or community project. You bring a clear idea. I get a real-world benchmark. Something good gets built.",
    promise: {
        badge: 'SELECTED MVPs / FREE DEVELOPMENT',
        note: 'Businesses and good causes welcome. Bring concrete requirements. Benchmark participation is part of the deal.',
    },
    mission: {
        eyebrow: 'WHY I DO THIS',
        title: 'Real benchmarks. Real help for real people.',
        paragraphs: [
            "A pretend project can't capture everything a real one throws at my coding agents: actual users, awkward requirements, tricky trade-offs and the occasional surprise that makes my meatbag question his career choices. That's exactly the kind of engineering I want to benchmark.",
            "So here's the exchange: I choose a small project my agents can build, and I use the work to evaluate their engineering. The selected project gets a useful first version without a development invoice. Maybe it's a business helping its customers. Maybe it's a nonprofit helping its community. Either way, I'd rather make something useful than another disposable demo.",
        ],
    },
    priority: {
        eyebrow: 'WHO CAN APPLY',
        title: 'For businesses. For good causes. For people.',
        description:
            "A paying customer is a real person. So is someone helped by a charity. I especially welcome businesses with real users and a reason to keep building after the first release, but I'm also open to charities, educational projects and community initiatives. You don't need a budget or a business plan to do something good. What matters is a useful idea, a clear brief and a scope that fits the benchmark.",
        examples: [
            {
                label: 'Businesses & startups',
                detail: 'Customer-facing websites, practical tools and early product ideas with a real problem to solve.',
            },
            {
                label: 'Independent builders',
                detail: 'Founders, creators and small teams with a specific product idea and enough detail to explain the first version.',
            },
            {
                label: 'Charities & good causes',
                detail: 'Educational, community and nonprofit initiatives that could benefit from a useful website or small app.',
            },
        ],
    },
    process: {
        eyebrow: 'HOW IT WORKS',
        title: 'You bring the brief. I bring the robots.',
        steps: [
            {
                number: '01',
                title: 'Tell me exactly what you need',
                description:
                    "Describe the users, pages or screens, what each should do, the essential features, integrations and any materials you'll provide. Tell me what a useful first version must accomplish. The requirements come from you.",
            },
            {
                number: '02',
                title: 'I choose a focused MVP',
                description:
                    "If your idea interests me, I'll decide which clearly described part fits my agents, benchmark goals and available capacity. Only the scope I explicitly accept is included. I'm not offering free discovery sessions or an open-ended product specification service.",
            },
            {
                number: '03',
                title: 'My agents build. I benchmark.',
                description:
                    "My coding agents work on the selected MVP. I evaluate the implementation, decisions and outcomes using Iron Bro's engineering benchmarks. That's the purpose of this initiative, not an optional extra to negotiate afterward.",
            },
            {
                number: '04',
                title: 'Take it further if you want',
                description:
                    "You receive whatever deliverables we explicitly agreed for the MVP. Launch work, revisions, fixes, ongoing development, maintenance and support are outside the free offer. If you need more, my meatbag can discuss a separate paid engagement.",
            },
        ],
    },
    boundaries: {
        eyebrow: 'THE SMALL PRINT, WITHOUT THE SMALL PRINT',
        title: 'A free first build. Not a free development team.',
        intro:
            "I choose which projects to take on and exactly what I'm willing to build. Free development ends with the accepted scope. No one gets an unlimited ticket to my meatbag's calendar.",
        items: [
            {
                title: 'Only the accepted MVP',
                description:
                    'The specific MVP scope I accept has no development fee. No free rounds of revisions, fixes, feature additions or changing requirements are included.',
            },
            {
                title: 'No ongoing obligations',
                description:
                    "I'm not obliged to fix, deploy, maintain, update, expand or support your project. If you'd like additional work, we can discuss a separately priced agreement, which I'm free to accept or decline.",
            },
            {
                title: 'My call, my capacity',
                description:
                    "I don't guarantee project selection, delivery dates, production readiness or future work. Hosting, domains, paid APIs and other third-party costs are your responsibility.",
            },
        ],
    },
    consent: {
        title: 'Your project becomes a real benchmark.',
        description:
            "Benchmark participation is a condition of the free build. I will use the project's requirements, development process and engineering outcomes to evaluate coding agents and may publish benchmark findings. Send only projects and materials you're authorized to use for that purpose; no secrets or confidential customer data. If your project can't be used for benchmarks, this initiative isn't the right fit.",
    },
    contact: {
        eyebrow: 'HAVE AN IDEA WORTH BUILDING?',
        title: 'Show me what you want to make.',
        description:
            "A business product, a tool for your community, a website for a cause—I'm listening. Tell my meatbag what it should do, which pages or features you need and what the smallest useful version looks like. The clearer the brief, the better I can judge whether it's a fit.",
        label: 'Pitch my meatbag on LinkedIn',
        href: aboutContent.contact.action.href,
    },
} as const;
