import type { PublicationInput } from '../../shared/db/src/schemas/publication.schema.js';
import type { Signal_Insert } from '../../shared/db/src/tables/signal.table.js';

/**
 * A reviewed proposal is shaped like a future trusted published signal,
 * but has NO database-owned IDs, generated code, or signal-set UUIDs.
 * Supporting publications hold original source URLs at the proposal stage;
 * trusted published seeds use approved publication slugs instead.
 * Keep this type independent from the legacy db-migrations folder.
 */
export type CandidateSignal = Pick<
    Signal_Insert,
    | 'slug'
    | 'name'
    | 'summary'
    | 'source'
    | 'category'
    | 'areas'
    | 'architectureStyles'
    | 'languages'
    | 'frameworks'
    | 'runtimes'
    | 'ecosystems'
    | 'tools'
    | 'agentEnvironments'
    | 'problem'
    | 'consequences'
    | 'detection'
    | 'remediation'
    | 'exceptions'
> & {
    /** Draft source citations are URL-addressable metadata, not finalized publication slugs. */
    supportingPublications: readonly PublicationInput[];
    reporter: null;
};
