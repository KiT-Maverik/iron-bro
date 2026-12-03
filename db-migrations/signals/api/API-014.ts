import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Edited and classified from signals/api/API-014.md; frozen source remains intact. */
const signal = {
    slug: 'bulk-api-reports-success-while-silently-dropping-failed-items',
    name: 'Bulk API Reports Success While Silently Dropping Failed Items',
    summary:
        'A partially successful import or batch operation reports undifferentiated success and hides failed records.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An import, export or batch mutation processes multiple independent items but treats some failures as recoverable, continues with successful items, then returns an unqualified success result without exposing which items failed or what remediation is needed.',
    consequences:
        '- Clients believe all records were processed and skip retries or reconciliation.\n- Partial data loss or stale state persists undetected until downstream validation.',
    detection:
        '- Trace item-level error collection and final response/operation metadata for known mixtures of valid and invalid input.\n- Confirm the API promises all-or-nothing or communicates partial success, and whether a client can identify failed items by stable index or ID.\n- Do not flag an intentionally atomic batch that rolls back all items on failure or an operation that explicitly reports partial results through a separate channel.\n- For an asynchronous batch operation that permits partial success, inspect final operation metadata and item-level correlation. Do not mistake an initial accepted response for successful completion of every item.',
    remediation:
        '- For partial-success contracts, return or expose structured per-item failure details and completion state; preserve enough correlation for targeted retry.\n- For atomic contracts, fail or rollback the entire operation and communicate that outcome without misrepresenting it as partial success.',
    exceptions:
        '- Lossy approximate analytics and explicitly best-effort bulk imports can intentionally omit per-item acknowledgements if callers agree to the semantics.',
    supportingPublications: ['google-aip-153', 'google-aip-193', 'google-aip-234', 'google-aip-235'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
