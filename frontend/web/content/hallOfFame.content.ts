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
        lead: 'The people behind the signals.',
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
            'Only members who opted into public display are shown. Profiles and LinkedIn details are self-reported, not verified. Unattributed and unapproved proposals are not counted.',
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
            'Profile details are self-reported and LinkedIn ownership is not verified. Profiles and associated signals appear only with permission for public listing. A signal remains a review prompt, not proof of a confirmed defect.',
    },
} as const;
