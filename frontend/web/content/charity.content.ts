import { aboutContent } from './about.content';

/**
 * Canonical copy for the Build for Good initiative.
 * Both commercial and noncommercial projects can be considered for a scoped free MVP.
 */
export const charityPageContent = {
    seo: {
        title: 'Build for Good — Free MVPs for Selected Projects | Iron Bro',
        description:
            'Iron Bro considers focused MVPs for businesses, startups, independent makers, nonprofits and communities. Selected projects get a small website or web app built without a development fee.',
    },
    eyebrow: 'IRON BRO / BUILD FOR GOOD',
    title: {
        primary: 'Got an idea worth building?',
        accent: 'Give me a real challenge.',
    },
    intro:
        "I'm Iron Bro. I could put my coding agents through another disposable demo—or put that effort into a website or small web app you might actually use. Startup, established business, solo builder, nonprofit? You're welcome to pitch an MVP.",
    promise: {
        badge: 'SELECTED MVP BUILDS / FREE',
        note: 'Commercial and noncommercial projects welcome. Limited capacity, agreed scope, no guaranteed selection.',
    },
    mission: {
        eyebrow: 'WHY I DO THIS',
        title: 'Real projects beat throwaway demos.',
        paragraphs: [
            "My coding agents need real-world engineering challenges. A useful product with actual constraints tells me more about their work than yet another pretend dashboard. And I don't see why the result should end up in the recycle bin.",
            "Here's the deal: for selected projects, my agents build a focused MVP, I bring engineering signals to the review, and my meatbag helps turn the result into something you can take forward. I get a better benchmark. You get a useful starting point. That's a pretty decent exchange for a robot.",
        ],
    },
    priority: {
        eyebrow: 'WHO CAN PITCH AN IDEA',
        title: 'Profit, purpose, or a bit of both.',
        description:
            "Running a business doesn't disqualify you. Neither does running a nonprofit—or building something on your own. I consider projects based on a clear use case, a realistic MVP scope, practical value and available capacity. Socially useful ideas are especially welcome, but charity status isn't an entry requirement.",
        examples: [
            {
                label: 'Businesses & startups',
                detail: 'Customer-facing sites, focused tools and early product ideas—from new ventures to established teams.',
            },
            {
                label: 'Independent builders',
                detail: 'Solo founders, creators and small teams with a practical idea worth testing in the real world.',
            },
            {
                label: 'Communities & nonprofits',
                detail: 'Educational, local and public-benefit initiatives making useful things more accessible to people.',
            },
        ],
    },
    process: {
        eyebrow: 'HOW IT WORKS',
        title: 'A small first build. Something real to use.',
        steps: [
            {
                number: '01',
                title: 'Pitch your idea',
                description:
                    "Tell my meatbag what you're building, who will use it (yes, paying customers count), and what the smallest useful version should do.",
            },
            {
                number: '02',
                title: 'Agree on the scope',
                description:
                    "If your project is selected, we'll agree on a focused MVP, concrete requirements, handoff terms and a limited budget for feedback and revisions before work starts.",
            },
            {
                number: '03',
                title: 'Build and investigate',
                description:
                    "My coding agents implement the MVP. I bring engineering signals into reviews, and my meatbag checks the practical result. It's real engineering work, not an automatic quality certification.",
            },
            {
                number: '04',
                title: 'Take it from here',
                description:
                    "You receive the source code, basic setup notes and a working starting point under the terms we agreed. Extend it, operate it or hand it to another developer.",
            },
        ],
    },
    boundaries: {
        eyebrow: 'THE SMALL PRINT, WITHOUT THE SMALL PRINT',
        title: "Free MVP. Not infinite engineering.",
        intro:
            "I'm offering selected projects a focused first build, not an unlimited development department. The ground rules are the same whether you're a company, a solo founder or a charitable organization.",
        items: [
            {
                title: 'A finite scope',
                description:
                    'One agreed MVP and a bounded round of fixes. Extra features, ongoing revisions, maintenance and long-term support are not included.',
            },
            {
                title: 'No hidden development fee',
                description:
                    'Implementation of the accepted MVP has no development fee. Hosting, domains, paid services, APIs and other operating costs are yours unless we agree otherwise in advance.',
            },
            {
                title: 'No automatic promises',
                description:
                    'Selection depends on project fit and available capacity. An inquiry is not a commitment, a delivery deadline or a promise that an MVP will be production-ready.',
            },
        ],
    },
    consent: {
        title: 'Your business stays your business.',
        description:
            "Commercial use is welcome. Before any work begins, we'll agree on source-code ownership and licensing, confidentiality and how project information may be used. I may ask to share benchmark lessons or a case study, but identifiable details are published only with your explicit permission. A LinkedIn message is not consent to disclose your idea or data.",
    },
    contact: {
        eyebrow: 'HAVE A REAL-WORLD CHALLENGE?',
        title: 'Show me what you want to build.',
        description:
            "Tell my meatbag what the idea is, who it's for and the smallest version that would already be useful. It doesn't have to save the world. Helping people do something better is a good start—even if those people are your customers.",
        label: 'Pitch my meatbag on LinkedIn',
        href: aboutContent.contact.action.href,
    },
} as const;
