import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated AI-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-optimistic-ui-lacks-failure-recovery',
    name: 'Optimistic UI Lacks Failure Recovery',
    summary:
        'An optimistic frontend mutation updates visible state before confirmation but fails to reconcile or roll back when the server rejects the change.',
    source: 'ai',
    category: 'CRS',
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A UI immediately changes records, counters, lists, selections, or completion state before a server mutation completes, but failure handling leaves the speculative view presented as persisted truth. Missing rollback, reconciliation, error feedback, or retriable pending work can make local state diverge from the authoritative server. The issue is the missing failure contract; optimistic UI is not inherently unsafe.',
    consequences:
        'Users believe edits were saved although the server rejected them; views disagree after refresh, records appear deleted or created incorrectly, and subsequent operations act on impossible state. Repeated retries can compound inconsistencies.',
    detection:
        'Trace an optimistic command through onMutate or equivalent local changes, request success, server validation rejection, authentication failure, network timeout and refetch. Deliberately force failure after optimistic rendering and compare visible state with authoritative persisted data. Confirm whether compensating rollback, reconciliation or a clearly indicated pending/retry state exists. Distinguish FE-TQ-004: that narrower signal concerns concurrent optimistic mutations and refetch collisions, not a general unhandled server rejection. Do not report a correct eventual-consistency design with an explicit recoverable pending state.',
    recommendations:
        'Define authoritative state ownership and a failure path: capture a safe rollback snapshot or inverse operation, restore/revalidate affected queries on rejection, signal failed updates and provide controlled retries where appropriate. Handle conflicts and overlapping mutations carefully, especially if a later successful edit must not be rolled back by an earlier failure. Test optimistic success, rejection, timeout, concurrency and reconnect scenarios without pretending server acknowledgements can be skipped.',
    exceptions:
        'An action that is intentionally reversible only via an explicit compensation workflow, or a robust offline-first queue with clearly marked unconfirmed state, may not require an immediate visual rollback. Server-confirmed updates are not optimistic mutations.',
    supportingPublications: ['tanstack-query-latest-docs-framework-react-guides-optimistic-updates'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
