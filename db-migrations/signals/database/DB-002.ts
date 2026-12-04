import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-002.md; historical label DB-002 is not a database key. */
const signal = {
    slug: 'database-unbounded-database-result-materialization',
    name: 'Unbounded Database Result Materialization',
    summary:
        'A potentially large query loads an entire result set into application memory without an operational bound.',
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
        'A production code path calls an unrestricted ORM find/list, converts all rows into arrays, or sorts/filters/paginates after loading, although the consumer needs only a small subset or can stream data.',
    consequences:
        '- Memory and transfer costs grow with table size and can exhaust a service.\n- Application-side pagination still queries and transfers unnecessary rows.',
    detection:
        '- Trace limit/offset/cursor, projection and predicates from route to generated SQL; identify missing server-side bounds.\n- Check expected row cardinality, request volume, result usage and whether processing can be pushed into the database or streamed.\n- Randomly selecting one row by first loading all records or IDs is another variant: confirm candidate growth, memory/transfer cost and required distribution. A bounded list of keys may be appropriate. SQLA-016 covers database-side randomization cost separately; do not double-report application-side materialization.\n- Flag only when growth is plausible and no explicit bounded-invariant or batch-job design explains the choice.',
    remediation:
        '- Apply a justified server-side limit/pagination, filter and projection; consider streaming/batched background jobs for full scans.\n- Ensure ordering is deterministic when implementing pagination.',
    exceptions:
        '- Deliberate offline export, bounded reference tables and controlled batch processing may legitimately read all rows.',
    supportingPublications: [
        'learn-microsoft-en-us-ef-core-performance-efficient-querying',
        'postgresql-docs-current-using-explain-html',
        'sql-antipatterns',
        'release-it-1e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-microsoft',
    'release-it-1e',
    'sql-antipatterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
