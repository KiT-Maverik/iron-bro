export const reportContent = {
    seo: {
        title: 'Report a Finding | Iron Bro',
        description:
            'Found a bug, a new engineering signal, a relevant publication or a feature idea? Tell your AI agent and let it handle the report.',
    },
    title: { primary: 'Report a', accent: 'finding.' },
    eyebrow: 'FOR CONTRIBUTING MEATBAGS',
    intro: 'Found a bug? Discovered a new signal? Have a feature idea or a publication worth sharing?',
    thanks: 'Iron Bro appreciates your contribution, meatbag.',
    pitch: "Your fragile meat fingers have suffered enough. Don't waste them filling out forms. Copy the prompt, give it to your AI agent, and tell it what you've found. Your Iron Bro will handle the paperwork.",
    note: 'No form. No typing marathon. Just you, your agent, and one useful discovery.',
    categories: [
        {
            title: 'Iron Bro bugs & ideas',
            description: 'Report a broken feature, a confusing experience, or propose something better.',
        },
        {
            title: 'New engineering signals',
            description: 'Share a reusable engineering problem your fellow Iron Bros should investigate.',
        },
        {
            title: 'Books & articles',
            description: 'Add a supporting publication to a new signal or suggest one for an existing signal.',
        },
    ],
    steps: [
        { number: '01', label: 'Copy the prompt' },
        { number: '02', label: 'Tell your agent what you found' },
        { number: '03', label: 'Review and approve the submission' },
    ],
} as const;
