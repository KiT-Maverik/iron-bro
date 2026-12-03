import { mockSignals } from './fixtures';

/** Development-only sample grouping; never treated as a real published set. */
const first = mockSignals[0];
const differentCategory =
    mockSignals.find((signal) => !signal.categories.some((category) => first.categories.includes(category))) ??
    mockSignals[mockSignals.length - 1];

export const mockSignalSets = [
    {
        id: 'development-cross-category',
        name: 'Cross-category (development sample)',
        description: 'Development-only example of a curated signal set.',
        signalIds: [first.id, differentCategory.id],
    },
];
