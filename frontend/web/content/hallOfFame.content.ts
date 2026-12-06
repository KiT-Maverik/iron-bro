/**
 * Human-facing copy for the public opt-in contributor directory.
 * Counts are always returned by the real catalog API; never hardcode rankings.
 */
export const hallOfFameContent = {
    seo: {
        title: 'Hall of Fame — Iron Bro',
        description: 'Meet the opt-in contributors behind published Iron Bro engineering review signals.',
    },
    hero: {
        eyebrow: 'IRON BRO / COMMUNITY',
        title: 'Hall of',
        highlight: 'Fame.',
        lead: 'The pseudonyms behind the signals.',
        description:
            'Discover contributors who chose to share their work. Rankings reflect published signals, not submissions or review reports.',
    },
    list: {
        title: 'Community contributors',
        subtitle: 'Ranked by published, attributed engineering signals.',
        columns: ['Rank', 'Contributor', 'Published signals'],
        loading: 'Loading the Hall of Fame…',
        error: 'Could not load the Hall of Fame.',
        empty: 'No contributors have opted into the public Hall of Fame with published signals yet.',
        end: 'There are no contributors on this page.',
        retry: 'Try again',
        next: 'Next page',
        previous: 'Previous page',
        linkedIn: 'LinkedIn profile',
        openProfile: 'View profile',
        privacy:
            'Only opted-in contributors and published, attributed signals appear. Pseudonyms and roles are self-declared, not verified. Real names or LinkedIn require separate human acknowledgement. Review findings remain private.',
    },
    profile: {
        back: 'All contributors',
        eyebrow: 'HALL OF FAME / REPORTER',
        published: 'Published signals',
        signalsTitle: 'Signals contributed',
        signalsSubtitle: 'Published engineering review signals attributed to this contributor.',
        loading: 'Loading reporter profile…',
        notFound: 'This public reporter profile is unavailable.',
        error: 'Could not load this reporter profile.',
        empty: 'No published signals found on this page.',
        retry: 'Try again',
        privacy:
            'Personas and optional personal details are self-reported, not verified. Public listings include only attributed published signal proposals, never private review findings. A signal is not proof of a confirmed defect.',
    },
} as const;
