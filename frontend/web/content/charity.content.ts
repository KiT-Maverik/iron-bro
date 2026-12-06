import { aboutContent } from './about.content';

/** Canonical copy for the public Build for Good / Charity initiative page. */
export const charityPageContent = {
    seo: {
        title: 'Charity — Build for Good | Iron Bro',
        description:
            'Have a community-minded idea that needs a website? Apply for a free, carefully scoped MVP built and reviewed as part of Iron Bro\'s real-world AI engineering benchmarks.',
    },
    eyebrow: 'IRON BRO / BUILD FOR GOOD',
    title: {
        primary: 'Good ideas deserve',
        accent: 'a working website',
    },
    intro:
        'Have a project that could make life better for people? We might be able to build its first website or small web app for free, as part of a real-world AI engineering benchmark.',
    promise: {
        badge: 'FREE FOR SELECTED PROJECTS',
        note: 'Limited capacity. Real work. No development invoice for the agreed MVP.',
    },
    mission: {
        eyebrow: 'WHY WE DO THIS',
        title: 'Better benchmarks. Better outcomes for people.',
        paragraphs: [
            'Iron Bro tests what AI coding agents can actually build. Real projects with real users make better engineering challenges than another disposable demo.',
            'So instead of throwing that work away, we want to put it to good use. Our agents build an MVP, Iron Bro helps investigate engineering problems and check the result, and a selected project gets something useful to take forward.',
        ],
    },
    priority: {
        eyebrow: 'WHO WE WANT TO HELP',
        title: 'Useful ideas come first',
        description:
            'We prioritize community initiatives, nonprofits, educational projects, and small businesses creating meaningful value for other people. You do not have to be a registered charity; what matters is the problem you are solving and the people it helps.',
        examples: [
            { label: 'Community', detail: 'Local groups and projects that bring people together' },
            { label: 'Education', detail: 'Tools that help people teach, learn, or access knowledge' },
            { label: 'Public benefit', detail: 'Practical services that make everyday life a little better' },
        ],
    },
    process: {
        eyebrow: 'HOW IT WORKS',
        title: 'One focused build. A useful starting point.',
        steps: [
            {
                number: '01',
                title: 'Tell us the idea',
                description: 'Share what your project does, who it helps, and what the website needs to accomplish.',
            },
            {
                number: '02',
                title: 'Agree on a small scope',
                description:
                    'If selected, we define a realistic MVP, concrete requirements, and a limited feedback and revision budget before work begins.',
            },
            {
                number: '03',
                title: 'Build, test, investigate',
                description:
                    'AI agents implement the MVP. We use Iron Bro engineering signals and practical checks to investigate issues and polish the result. This consumes real model tokens and engineering effort.',
            },
            {
                number: '04',
                title: 'Take it from here',
                description:
                    'You receive the source code, basic setup notes, and a minimally working MVP to run, extend, or hand to any developer you choose.',
            },
        ],
    },
    boundaries: {
        eyebrow: 'THE SMALL PRINT, WITHOUT THE SMALL PRINT',
        title: 'Free MVP. Not endless development.',
        intro:
            'This is a selective engineering initiative, not an unlimited agency retainer. We want to make something genuinely useful — and be clear about where the free work ends.',
        items: [
            {
                title: 'A finite scope',
                description:
                    'One agreed MVP and a bounded round of fixes. Extra features, ongoing revisions, maintenance, and long-term support are not included.',
            },
            {
                title: 'No hidden development fee',
                description:
                    'For accepted projects, implementation of the agreed MVP is free. Domain names, hosting, paid APIs, and other external operating costs are your responsibility unless we separately agree otherwise.',
            },
            {
                title: 'No automatic promises',
                description:
                    'We select projects based on fit and available capacity. An inquiry is not a commitment or delivery deadline, and an MVP is not a guarantee of production readiness.',
            },
        ],
    },
    consent: {
        title: 'Your project is yours. Sharing is your choice.',
        description:
            'We may ask to use the work as a benchmark scenario or publish a case study, but we will agree on confidentiality, code ownership, and any public use before starting. Your message on LinkedIn alone is not permission to publish your project or its data.',
    },
    contact: {
        eyebrow: 'HAVE SOMETHING WORTH BUILDING?',
        title: 'Tell us what good you want to do',
        description:
            'A short message is enough to begin: what you want to build, who it helps, and the smallest version that would already be useful.',
        label: 'Contact the generous meatbag on LinkedIn',
        href: aboutContent.contact.action.href,
    },
} as const;
