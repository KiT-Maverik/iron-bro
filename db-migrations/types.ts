import type { SignalSet_Insert } from '../shared/db/src/tables/signalSet.table.js';
import type { Book_Insert } from '../shared/db/src/tables/book.table.js';
import type { SignalSetSlug } from './signal-sets/index.js';

/** Editorial content never carries PostgreSQL-generated IDs or relationship UUIDs. */
export type SignalSetSeed = Omit<SignalSet_Insert, 'id'> & { slug: SignalSetSlug };

/** Resolve the typed set slug to a database UUID only in a trusted importer. */
export type BookSeed = Omit<Book_Insert, 'id' | 'signalSetId' | 'createdAt' | 'updatedAt'> & {
    signalSetSlug: SignalSetSlug;
};
