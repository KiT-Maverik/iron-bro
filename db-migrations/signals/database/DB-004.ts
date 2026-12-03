import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-004.md; historical label DB-004 is not a database key. */
const signal = {
    slug: 'database-cartesian-explosion-from-related-entity-joins',
    name: 'Cartesian Explosion from Related-Entity Joins',
    summary:
        'Joining independent one-to-many relations multiplies child rows, inflating results and potentially corrupting aggregates.',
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
        'One ORM eager-load or SQL query joins several independent one-to-many relations at their raw row grain, multiplying child combinations for each parent. This can cause excessive result transfer; when aggregation follows the join, sums and counts may be mathematically wrong even if the query is fast.',
    consequences:
        '- Redundant data transfer and decoding can dominate query cost.\n- Memory or processing cost rises unexpectedly with child collection size.\n- Aggregates over multiplied rows can return incorrect counts or totals even if transfer cost is small.',
    detection:
        '- Inspect generated SQL and EXPLAIN/actual row counts, especially when multiple sibling collections are joined.\n- Compare rows returned to distinct parent and child counts; look for product-like multiplication, not merely the presence of JOIN.\n- Establish the grain of each joined relation and aggregate. Test two independent child collections with multiple rows; compare counts and sums to independently calculated expected values. Inspect intermediate row counts before GROUP BY.\n- Assess whether split queries increase round trips or risk inconsistent snapshots before recommending them.\n\n**Editorial review of a book example (Ambler and Sadalage, Ch. 11, Figure 11.4):** The illustrated Customer-to-Account and Customer-to-Insurance join applies separate SUMs after joining both independently repeating child relations. Where both are one-to-many, each child row can be counted repeatedly and totals inflated. The authors present this as an example of view creation, **not as a warning about Cartesian explosion**. Verify row grain and preaggregate children when needed; do not treat every multi-table join as defective.',
    remediation:
        '- Consider split/batched queries or targeted projections; select a strategy based on cardinality, latency and consistency requirements. Preaggregate each independent child relation at the required grain before joining, or use conditional aggregation over one relation where appropriate. Do not use DISTINCT as a blanket fix for sums.',
    exceptions:
        '- Small bounded joins and well-optimized joins can be faster and simpler than split requests. A multi-relation query with preaggregated children, independent scalar subqueries, or otherwise proven correct aggregate grain is not defective merely because it joins multiple tables.',
    supportingPublications: [
        'refactoring-databases',
        'learn-microsoft-en-us-ef-core-performance-efficient-querying',
        'learn-microsoft-en-us-ef-core-querying-single-split-queries',
        'sql-antipatterns',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-microsoft',
    'refactoring-databases',
    'sql-antipatterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
