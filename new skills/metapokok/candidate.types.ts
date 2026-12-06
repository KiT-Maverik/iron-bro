import type { Signal_Insert } from '../../shared/db/src/tables/signal.table.js';

/**
 * A reviewed proposal is shaped like a future trusted published signal,
 * but has NO database-owned IDs, generated code, signal-set UUIDs or source links yet.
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
    /** Publication references are assigned after review and DB catalog reconciliation. */
    supportingPublications: null;
    reporter: null;
};
