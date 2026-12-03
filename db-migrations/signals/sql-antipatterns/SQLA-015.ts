import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed signal from signals/sql-antipatterns/SQLA-015.md; identity assigned by PostgreSQL on import. */
const signal = {
    slug: 'grouped-query-selects-an-unproven-representative-row',
    name: 'Grouped Query Selects an Unproven Representative Row',
    summary:
        'A grouped aggregate projects non-grouped values or unrelated aggregates as though they came from the same selected row.',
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
        'A query attempts to retrieve a representative row, such as the newest event per entity, by combining MAX(timestamp) with an ungrouped ID or with an independent MAX(id). The query does not establish that the projected attributes belong to the row satisfying the selection criterion.',
    consequences:
        'Strict database modes may reject the query; permissive behavior may return an arbitrary or mismatched ID. Ties can produce multiple rows or unstable choices, causing wrong records to be acted upon.',
    detection:
        'Identify GROUP BY projections, ORM aggregation and any follow-up lookup. Establish functional dependency for every nonaggregated value and intended tie semantics. Test groups with different IDs and timestamps, tied extrema and changed insertion order. Confirm an ambiguous or incorrect representative, not merely a column omitted from GROUP BY.',
    remediation:
        'If only the aggregate is needed, project only group keys and aggregates. To retrieve a row use a correctly scoped aggregate-and-join, an anti-join, a correlated subquery or an engine-supported window function such as ROW_NUMBER with a deterministic tie-breaker when exactly one row is required. Use RANK or a correctly scoped join if all ties must be retained. Verify join keys and compare plans for the workload.',
    exceptions:
        'A projected field may be functionally dependent on the group key and supported by the dialect. Independent aggregates are valid when the consumer wants independent statistics, not attributes of the same row. A guaranteed monotonic relation can justify paired maxima if it is a real enforced invariant.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
