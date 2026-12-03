import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Typed editorial review of signals/api/API-024.md; no database-generated identities. */
const signal = {
    slug: 'batch-mutation-violates-its-atomicity-contract',
    name: 'Batch Mutation Violates Its Atomicity Contract',
    summary:
        'A batch update/delete contract promises all-or-nothing behavior but commits some items when another item fails.',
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
        'An endpoint advertises an atomic batch, or executes synchronously under an all-or-nothing contract, but processes entries individually and commits successful modifications before discovering validation, authorization or database failures in later entries.',
    consequences:
        '- Clients see partial durable state even when they were promised a transaction.\n- Compensation and retries become ambiguous, especially for deletion or financial mutations.',
    detection:
        "- Read the batch operation's documented transactional and partial-success semantics, including whether asynchronous partial results are explicitly allowed.\n- Send a controlled batch with a valid first item and an invalid later item, then inspect durable state for all entries and the final response. Inject an exception between items where safe.\n- Distinguish API-014, which detects _undisclosed_ item failures: this signal requires a broken **all-or-nothing invariant** even when partial outcomes are truthfully reported.\n- Include batch-create as well as batch-update/delete operations. In an advertised atomic synchronous batch, inject a conflict or validation failure after earlier valid items and check rollback; do not conflate documented asynchronous partial success with a broken atomicity guarantee.",
    remediation:
        '- Enclose participating database mutations in an appropriate atomic transaction or use a coordinated operation that guarantees the advertised outcome.\n- If true atomicity is unavailable, revise the public contract with explicit partial-success metadata, version compatibility and adequate client recovery behavior.',
    exceptions:
        '- Asynchronous best-effort batch APIs can intentionally permit partial success if that behavior is clear and clients can reconcile outcomes.',
    supportingPublications: ['google-aip-234', 'google-aip-235', 'google-aip-233'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
