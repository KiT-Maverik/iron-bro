import type { SignalSet_Insert } from '../../shared/db/src/tables/signalSet.table.js';

/**
 * Aggregate of signals supported by books authored by Robert C. Martin (Uncle Bob).
 * Membership is resolved from the reviewed constituent book sets after signal UUIDs
 * have been allocated by PostgreSQL. Do not duplicate their IDs in this seed.
 */
const signalSet = {
    id: 'd36f4031-19ca-40d5-aa58-8ab2df6aa14a',
    name: 'Uncle Bob Signals',
    description:
        'Signals supported by Robert C. Martin (Uncle Bob) books, aggregated across editions and publications.',
    signalIds: [],
} satisfies SignalSet_Insert;

export default signalSet;
