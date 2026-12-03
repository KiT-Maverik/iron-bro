import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-005.md; historical label DB-005 is not a database key. */
const signal = {
    slug: 'database-query-plan-assumption-without-evidence',
    name: 'Query Plan Assumption Without Evidence',
    summary:
        'A performance-critical query relies on an assumed index or access path that the database planner does not actually use.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Query performance is justified by the existence of an index or a seemingly selective predicate, while the actual execution plan, data distribution and parameter values contradict that assumption.',
    consequences:
        '- Full scans, large sorts or unexpected joins cause growing latency as the dataset evolves.\n- Index additions alone can increase write cost without improving the actual workload.',
    detection:
        '- Test representative parameter combinations, realistic table volumes and data distributions before concluding that an individually optimized or dynamically assembled SQL query will scale. A healthy development-dataset plan may become an expensive join/scan in production; check *observed* query shapes rather than condemning handwritten SQL as such.\n- Identify slow/high-cost query shapes and review EXPLAIN/EXPLAIN ANALYZE or equivalent representative plans safely.\n- Inspect actual versus estimated row counts, index usage, filter selectivity, sorting and join choices across realistic parameters.\n- Check missing useful access paths, composite-key ordering, functions on indexed columns and predicates such as leading-wildcard matches against the actual engine and index type. Confirm that the existing plan is costly for a required workload and that a better path is feasible; do not report intentional sequential scans as bugs just because an index exists.\n\n- For keyword search, verify whether the actual index supports the chosen predicate and whether full-text or specialized substring indexing fits the search semantics. SQLA-018 adds search relevance and architectural checks; report the same access-path issue once.',
    remediation:
        '- Use query plans and workload data to choose predicate/query changes, statistics improvements or targeted indexes; benchmark representative data. For example, use an equivalent bounded date range rather than a function on a date column where the semantics permit it, or an appropriate expression index where supported. Prioritize aggregate workload cost, not isolated slow-query anecdotes.\n- SQLA-012 covers independently wasteful index maintenance; do not report both for a single query-plan defect.',
    exceptions:
        '- Small tables, broad predicates and some column transformations are legitimately served by sequential scans.',
    supportingPublications: [
        'designing-data-intensive-applications',
        'postgresql-docs-current-using-explain-html',
        'learn-microsoft-en-us-ef-core-performance-efficient-querying',
        'sql-antipatterns',
        'release-it-1e',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'company-microsoft',
    'designing-data-intensive-applications',
    'release-it-1e',
    'sql-antipatterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
