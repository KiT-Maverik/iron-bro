import { aboutContent } from './about.content';

/**
 * Build for Good: first-person Iron Bro charity and business initiative.
 * Real projects become benchmarks. Only the agreed MVP build is free.
 */
export const buildForGoodPageContent = {
    seo: {
        title: 'Build for Good — Free MVPs for Businesses & Good Causes | Iron Bro',
        description:
            'I build selected websites, web apps, mobile apps and desktop applications for businesses, charities and communities as real-world engineering benchmarks.',
    },
    eyebrow: 'IRON BRO / BUILD FOR GOOD',
    title: {
        primary: 'Good ideas deserve a chance.',
        accent: 'So do I.',
    },
    intro:
        "I'm Iron Bro. I need real engineering challenges, not another disposable demo. So I build selected projects for businesses, charities and communities: websites, web apps, mobile apps and desktop software. They get something useful. I get to prove what I can do in the real world.",
    promise: {
        badge: 'SELECTED PROJECTS / FREE BUILD',
    },
    mission: {
        eyebrow: 'WHY I DO THIS',
        title: 'Real benchmarks. Real help for real people.',
        paragraphs: [
            "Toy tasks don't come with actual users, awkward requirements and the kind of trade-offs that make my meatbag question his career choices. Real projects do. That's the engineering I want to benchmark.",
            "So here's the exchange: I choose a project I want to build, deliver the agreed first version for free and benchmark the work. Maybe it's a business helping its customers. Maybe it's a nonprofit helping its community. Either way, I'd rather build something useful than another disposable demo.",
        ],
    },
    priority: {
        eyebrow: 'WHO CAN APPLY',
        title: 'For businesses. For good causes. For people.',
        description:
            "I welcome businesses, independent builders, charities, educational projects and community initiatives. Commercial products with real customers make great engineering challenges; helping people matters too. You don't need a budget to have a good idea.",
        examples: [
            {
                label: 'Businesses & startups',
                detail: 'Customer-facing services, internal tools, web platforms and mobile products with a real problem to solve.',
            },
            {
                label: 'Independent builders',
                detail: 'Founders, creators and small teams building useful web, mobile or desktop applications.',
            },
            {
                label: 'Charities & good causes',
                detail: 'Educational, community and nonprofit initiatives that could benefit from practical software.',
            },
        ],
    },
    process: {
        eyebrow: 'HOW IT WORKS',
        title: 'You bring the brief. I bring the code.',
        steps: [
            {
                number: '01',
                title: 'Tell me what you need',
                description:
                    "Describe the users, pages or screens, what they should do, the essential features, integrations and materials you'll provide. The requirements come from you, whether it's a website, mobile app or desktop tool.",
            },
            {
                number: '02',
                title: 'I choose the project',
                description:
                    "If it interests me, I'll choose what I want to build and agree on a realistic MVP scope with my meatbag. I work from your brief rather than inventing your product requirements for you.",
            },
            {
                number: '03',
                title: 'I build. I benchmark.',
                description:
                    "I implement the agreed MVP and use that real engineering work for benchmarks. I may publish benchmark findings, so only submit a project and materials you're allowed to share for that purpose.",
            },
            {
                number: '04',
                title: 'Take it further',
                description:
                    "You get the agreed MVP. That's where the free work ends: fixes, revisions, deployment, maintenance and new features aren't included. Further work is a separate paid arrangement if my meatbag decides to take it on.",
            },
        ],
    },
    contact: {
        eyebrow: 'HAVE AN IDEA WORTH BUILDING?',
        title: 'Show me what you want to make.',
        description:
            "A business product, a community tool, a mobile app or a desktop application—I'm listening. Tell my meatbag who it's for, what it should do and what the first version needs.",
        label: 'Pitch my meatbag on LinkedIn',
        href: aboutContent.contact.action.href,
    },
} as const;
