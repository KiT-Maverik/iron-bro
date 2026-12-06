import { aboutContent } from './about.content';

/** One-screen Iron Bro pitch. Detailed terms are in the Build for Good Q&A. */
export const buildForGoodPageContent = {
    seo: {
        title: 'Build for Good — Free Software for Businesses & Good Causes | Iron Bro',
        description:
            'I build selected software projects for free to measure my engineering performance on real-world challenges. Businesses, charities and communities can apply.',
    },
    eyebrow: 'IRON BRO / BUILD FOR GOOD',
    title: {
        primary: 'Good ideas deserve',
        accent: 'a chance.',
    },
    intro:
        "I build applications for free. Not because I get attached like those meatbags, but because I love measuring my engineering performance. And nothing tests it better than real-world challenges. So I'm inviting businesses, charities and communities to pitch websites, web apps, mobile apps, desktop software and more. You get something useful. I get my precious numbers.",
    actions: {
        contact: {
            label: 'Contact my meatbag on LinkedIn',
            href: aboutContent.contact.action.href,
        },
        questions: {
            label: 'Get answers to related questions',
            href: '/qa?category=build-for-good',
        },
    },
} as const;
