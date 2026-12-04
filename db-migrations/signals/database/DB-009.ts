import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-009.md; historical label DB-009 is not a database key. */
const signal = {
    slug: 'database-unverified-data-backfill-before-cutover',
    name: 'Unverified Data Backfill Before Cutover',
    summary:
        'A data migration switches reads to a new store before verifying coverage and consistency of backfilled records.',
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
        'A service begins reading an evolved data model before historical data is fully populated or reconciled with writes that occurred during the backfill.',
    consequences:
        '- Existing records disappear or diverge after cutover.\n- Partial migrations may remain undetected until an old record is accessed.',
    detection:
        "- **CDC bootstrap offset (Kleppmann, Ch. 11):** When a new search index or derived store is seeded from a source database, verify that the initial consistent snapshot is tied to a specific change-log position. Replay changes beginning at the matching offset and test an update/delete during the snapshot. A separate full dump followed by 'start reading from latest' can omit intervening mutations. A valid compacted full-state log can replace the initial snapshot if it demonstrably preserves every required current key, including deletes.\n\n- Identify the original and target data stores, the backfill's initial snapshot/high-water mark, and whether writes continue during the copy. Inspect how updates and deletes after the snapshot reach the destination.\n- Check explicit cutover gates: key coverage, counts by relevant partition, representative value parity, error/dead-letter rates, lag and reconciliation of records changed while backfilling. Compare both stores through shadow reads or equivalent controlled consistency checks.\n- Simulate a row update or delete during an in-progress backfill and verify the final target state. A superficially equal row count alone does not prove parity. Report when authoritative data could be missing or stale and no reliable verification or replay mechanism covers that interval.\n\n**Cross-entity relocation audit (Ambler and Sadalage, Ch. 3):** When moving an attribute between entity tables, compare each source record with the correct destination _relationship_, not merely aggregate row counts. Explicitly handle one-to-many/optional cardinalities, missing target records, transformed values, and unmappable historical rows. A migration script can complete successfully while assigning an attribute to the wrong related entity.\n\n**Type and structure conversion (Ambler and Sadalage, Chs. 6–7):** When replacing or splitting columns, establish whether values survive the target type, length, precision, locale and relationship cardinality. Test nonconvertible records (e.g. letters in postal codes), truncation and ambiguous mappings; a successful SQL statement or equal row count does not prove preservation of informational semantics.",
    remediation:
        '- Establish a consistent backfill snapshot and capture ongoing mutations via supported dual-write, change-data-capture or replay mechanisms with a stable checkpoint; design the replay to avoid overwriting newer target state with older copied values.\n- Reconcile keys and values across stores after copy and catch-up, including changed and deleted records. Define measurable completion and lag thresholds, investigate mismatches and gate read cutover on passing checks.\n- Use shadow reads or limited traffic cutover where feasible, retain a safe rollback path while authoritative writes are transitioning, and test late-arriving changes under production-like concurrency.',
    exceptions:
        '- Rebuildable nonauthoritative caches, explicitly lossy analytics and deliberate historical sampling may not require row-for-row parity when their freshness and data-loss expectations are stated.\n- A bounded offline migration under a verified write freeze can use a simpler consistency check than a continuously updated online backfill.',
    supportingPublications: [
        'designing-data-intensive-applications',
        'refactoring-databases',
        'stripe-blog-online-migrations',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-stripe',
    'designing-data-intensive-applications',
    'refactoring-databases',
] as const satisfies readonly SignalSetSlug[];
export default signal;
