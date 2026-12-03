import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed signal from signals/sql-antipatterns/SQLA-019.md; identity assigned by PostgreSQL on import. */
const signal = {
    slug: 'independent-query-responsibilities-forced-into-one-sql-statement',
    name: 'Independent Query Responsibilities Forced into One SQL Statement',
    summary:
        'A single SQL statement combines independently understandable operations in a way that prevents reliable validation or maintenance.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Developers optimize for the number of SQL statements rather than correctness or maintainability, forcing unrelated result sets, aggregation stages or presentation transformations into one entangled statement. The combined query obscures the meaning of intermediate data and makes changes risky.',
    consequences:
        'Intermediate results may multiply or filter rows unexpectedly; isolated business rules become difficult to test and changes can affect unrelated results. A complex plan may cost more than a simpler alternative despite fewer network round trips.',
    detection:
        'Identify the independently required outputs and reconstruct the expected row grain at each stage. Check whether a single statement is required for atomicity, snapshot consistency or measured latency. Confirm actual ambiguity, fragile maintenance, an incorrect result or disproportionate complexity rather than using query length or join count as a threshold. DB-004 is the narrower signal for join fan-out and inflated aggregates.\n\n**Proof requirement:** State the independent query responsibilities and the exact failed contract, using a minimal case that demonstrates wrong row grain, unintended row multiplication, brittle verification or material measured cost. Check the actual plan and transaction/snapshot requirements before proposing separation. Query length, join count and CTE count alone are not evidence. If the concrete defect is join fan-out corrupting aggregates, prefer DB-004 rather than filing this as an additional generic observation. A correct, maintainable and well-tested set-based statement is not a finding.',
    remediation:
        'Separate concerns using named CTEs, subqueries, views or staged set-based operations with clear intermediate contracts. When separate statements are appropriate, preserve required snapshot and transaction semantics and measure round-trip cost. Keep tests for intermediate cardinality and end results. Do not replace a correct set-based query with per-row calls.',
    exceptions:
        'Complex analytical queries, recursive calculations and transactional operations can naturally need many clauses. A readable, tested, efficient single statement is valid. No universal preference for more queries; report an independently actionable maintainability or correctness problem.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
