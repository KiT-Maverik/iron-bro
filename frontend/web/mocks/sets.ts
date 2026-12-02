import { mockSignals } from './fixtures';

/** Development-only sample grouping; never treated as a real published set. */
export const mockSignalSets = [{
    id: 'development-cross-category',
    name: 'Cross-category (development sample)',
    signalIds: [mockSignals[0].id, mockSignals[mockSignals.length - 1].id],
}];
