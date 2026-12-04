import { mockSignals } from './fixtures';

/** Development-only sample grouping; never treated as a real published set. */
const first = mockSignals[0];
const differentCategory =
    mockSignals.find((signal) => signal.category !== first.category) ?? mockSignals[mockSignals.length - 1];

export const mockSignalSets = [
    {
        id: '00000000-0000-4000-8000-000000000044',
        slug: 'development-cross-category',
        name: 'Cross-category (development sample)',
        description: 'Development-only example of a curated signal set.',
        type: 'book' as const,
        signalIds: [first.id, differentCategory.id],
    },
];
