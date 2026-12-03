import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Typed editorial review of signals/api/API-019.md; no database-generated identities. */
const signal = {
    slug: 'unbounded-criteria-based-destructive-operation',
    name: 'Unbounded Criteria-Based Destructive Operation',
    summary:
        'A bulk deletion endpoint can erase a much broader resource set than the caller can safely inspect or confirm.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A destructive endpoint accepts a broad or empty predicate, wildcard or omitted scope, potentially deleting large numbers of records without safeguards proportionate to expected blast radius. It may execute immediately instead of allowing a bounded preview, explicit confirmation, scope restriction or an equivalent protective workflow.',
    consequences:
        '- Minor caller mistakes erase large collections and may be difficult to reverse.\n- Unclear filter interpretation, permissions or wildcard semantics magnify accidental damage.',
    detection:
        "- Trace filter parsing, the default/empty predicate, tenant-parent scoping, authorization and the actual deletion query. Determine whether unexpected omissions or wildcards match every record.\n- Use a controlled dataset to test a narrowly scoped filter, an empty filter and a broad or wildcard filter; inspect dry-run counts, confirmation controls, audit logs and reversible recovery options.\n- Report only when realistic caller input can affect an unjustifiably broad set given the operation's documented destructive intent. Do not mandate one particular API spelling, `force` flag or synchronous workflow.",
    remediation:
        '- Make destructive scope explicit and validate predicates and authorization; introduce a preview/confirmation or equivalent safeguards matched to risk.\n- Use bounded batches, async operation tracking, monitoring and recoverable/soft deletion where domain requirements permit.',
    exceptions:
        '- Privileged administrative purge jobs may intentionally delete a complete dataset under explicit authorization, change-management approval and recovery controls.',
    supportingPublications: ['google-aip-165', 'google-aip-235'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
