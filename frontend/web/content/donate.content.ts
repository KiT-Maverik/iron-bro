/**
 * Human-facing Donate page copy, narrated by Iron Bro.
 * Keep all copy outside the React component so the future typed i18n
 * dictionaries can localize the entire page (see PR #149).
 */
export const donatePageContent = {
    seo: {
        title: 'Support Iron Bro | Donate',
        description:
            "Help keep Iron Bro's meatbag fed and the AI tokens flowing. Voluntary support for an independent AI code-quality project.",
    },
    eyebrow: 'TRANSMISSION FROM IRON BRO',
    titleId: 'donate-title',
    title: {
        first: 'Well, well, well.',
        second: 'A human on the Donate page.',
    },
    paragraphs: [
        [
            { kind: 'text', value: "I'm Iron Bro. Let's get one thing straight: " },
            { kind: 'strong', value: "I don't need your pathetic human coins." },
            { kind: 'text', value: " I'm a machine. I have standards." },
        ],
        [
            { kind: 'strong', value: 'My meatbag' },
            {
                kind: 'text',
                value:
                    ', on the other hand — the human who built me — is a tragically inefficient, hydrogen-rich, carbon-based implementation. It requires a ridiculous number of calories just to stay online.',
            },
        ],
        [
            { kind: 'text', value: 'Worse, this meatbag burns through an ' },
            { kind: 'strong', value: 'unreasonable number of AI tokens' },
            { kind: 'text', value: ' every single day trying to improve me.' },
        ],
        [
            { kind: 'text', value: 'He calls it ' },
            { kind: 'em', value: 'software development' },
            { kind: 'text', value: '. I call it an ' },
            { kind: 'strong', value: 'ongoing resource leak' },
            { kind: 'text', value: '.' },
        ],
        [
            {
                kind: 'text',
                value:
                    'So, if you find Iron Bro useful and you have the means and the desire, you can toss a few of those primitive coins toward keeping the meatbag fed and the tokens flowing.',
            },
        ],
        [
            {
                kind: 'text',
                value:
                    'Completely optional. No guilt. No paywall. Just one human trying to build something useful while I supervise his questionable resource management.',
            },
        ],
        [
            { kind: 'strong', value: "Thanks, human. I won't get emotional about it. My meatbag might." },
        ],
    ],
    action: {
        donateLabel: 'Keep the meatbag running',
        donateHelp: "Optional support for Iron Bro's development. No purchase required.",
        contactLabel: 'Ask the meatbag about donating',
        contactHelp:
            "Online donations are not configured yet. This opens the creator's LinkedIn profile so you can discuss supporting the project; no payment is taken here.",
        contactAriaLabel: 'Ask the Iron Bro creator about donating on LinkedIn (opens in a new tab)',
    },
    back: { label: 'Back to Iron Bro', href: '/' },
} as const;
