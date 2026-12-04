import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/sql-antipatterns/SQLA-027.md; source-only identifier not persisted. */
const signal = {
    slug: 'required-result-ordering-relies-on-implicit-row-order',
    name: 'Required Result Ordering Relies on Implicit Row Order',
    summary:
        'A query consumer assumes a stable first row or meaningful ordering although the query does not establish that order.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Code treats physical storage order, insertion order or incidental index traversal as the order of a relational query result. A first/last selection, ordered export or other sequence-sensitive operation lacks an explicit order that satisfies its contract.',
    consequences:
        'Plan changes, indexes and maintenance can alter the selected row or ordering without any business-data change; tests on a small database can conceal nondeterminism.',
    detection:
        'Inspect queries and ORM operations consumed by order-sensitive code, especially first/last, limit, exports and comparisons. Determine the required ordering and tie behavior. Check actual generated ORDER BY, not just model declaration order; confirm that unspecified or tied order can affect the result.',
    remediation:
        'Specify the required ordering and a stable tie-breaker when a total order is required; model business sequence explicitly rather than relying on surrogate identity. Use suitable indexes where workload justifies them. Test equal sort keys and insertion orders.',
    exceptions:
        'Unordered sets and arbitrary representative selections may not require ordering. A unique-result query does not require ordering. API-002 (PR #42) is the narrower pagination signal; avoid reporting both for the same issue.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
