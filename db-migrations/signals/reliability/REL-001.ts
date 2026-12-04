import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-001.md. No database-managed fields. */
const signal = {
    slug: 'cleanup-failure-skips-release-of-another-resource',
    name: 'Cleanup Failure Skips Release of Another Resource',
    summary: 'A cleanup operation that can throw or reject prevents remaining acquired resources from being released.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Resources are acquired together, but their release operations run sequentially in a single failure-sensitive cleanup path. If the first `close`, `dispose`, `release` or asynchronous cleanup rejects, later resources remain held, even when the main operation uses `finally`.',
    consequences:
        '- Connection, handle or lock pools leak under precisely the error conditions where resources are scarce.\n- A transient infrastructure failure may become persistent pool exhaustion or a cascading outage.',
    detection:
        '- Trace each resource from acquisition to every normal and exceptional exit, including failures *inside* cleanup. Identify code that can skip cleanup of a second resource when the first cleanup fails.\n- Check documented library guarantees: some ownership scopes, `using`/RAII constructs or composite disposers already guarantee independent release. Reproduce with an injected disposal failure where safe.\n- Report only when the allegedly skipped release is required and the cleanup operation can actually fail; do not assume every close method throws.',
    remediation:
        '- Use ownership-aware disposers, scoped constructs or nested `try/finally` so each resource is attempted independently; preserve the primary error and aggregate secondary cleanup errors appropriately.\n- Add a regression test that injects failure in the first disposal and verifies later resources are still released.',
    exceptions:
        '- A resource may transfer ownership or be released by an outer scope. A cleanup method proven nonthrowing does not create this issue.',
    supportingPublications: ['code-complete-2e', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e', 'release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
