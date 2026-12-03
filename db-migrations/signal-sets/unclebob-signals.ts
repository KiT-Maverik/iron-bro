import type { SignalSetSeed } from '../types.js';

/**
 * Aggregate of signals supported by books authored by Robert C. Martin (Uncle Bob).
 * Membership is resolved from the reviewed constituent book sets after signal UUIDs
 * have been allocated by PostgreSQL. Do not duplicate their IDs in this seed.
 */
const signalSet = {

    slug: 'unclebob-signals',
    name: 'Uncle Bob Signals',
    description:
        'Signals supported by Robert C. Martin (Uncle Bob) books, aggregated across editions and publications.',

} satisfies SignalSetSeed;

export default signalSet;
