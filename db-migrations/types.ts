import type { SignalSet_Insert } from '../shared/db/src/tables/signalSet.table.js';
import type { Signal_Insert } from '../shared/db/src/tables/signal.table.js';
import type { Book_Insert } from '../shared/db/src/tables/book.table.js';
import type { SignalSetSlug } from './signal-sets/index.js';

/** Editorial content never carries PostgreSQL-generated IDs or relationship UUIDs. */
export type SignalSetSeed = Omit<SignalSet_Insert, 'id'> & { slug: SignalSetSlug };

/** Resolve the typed set slug to a database UUID only in a trusted importer. */
export type BookSeed = Omit<Book_Insert, 'id' | 'signalSetId' | 'createdAt' | 'updatedAt'> & {
    signalSetSlug: SignalSetSlug;
};

/** Published editorial seed: no client/agent generated identity, index, code or timestamps. */
type PublishedSignalSeedBase = Omit<
    Signal_Insert,
    'id' | 'index' | 'reporterUserId' | 'createdAt' | 'updatedAt' | 'reporter' | 'recommendations'
> & {
    /** Explicit editorial choice; source slugs are resolved to DB UUIDs in the importer. */
    supportingPublications: string[] | null;
    /** A nullable, consented reporter snapshot is not a publication author. */
    reporter: NonNullable<Signal_Insert['reporter']> | null;
};

/**
 * Transition-only support for the trusted historical TypeScript catalog.
 * Never expose the legacy name through database, HTTP, MCP or new authoring contracts.
 * New authored seeds must use recommendations; removal of the old corpus removes this branch.
 */
export type PublishedSignalSeed =
    | (PublishedSignalSeedBase & { recommendations: Signal_Insert['recommendations']; remediation?: never })
    | (PublishedSignalSeedBase & { remediation: Signal_Insert['recommendations']; recommendations?: never });
