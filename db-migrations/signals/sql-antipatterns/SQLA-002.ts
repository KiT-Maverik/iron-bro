import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/sql-antipatterns/SQLA-002.md; independently assigned editorial identity. */
const signal = {
    slug: 'hierarchy-storage-and-traversal-mismatch',
    name: 'Hierarchy Storage and Traversal Mismatch',
    summary:
        'A relational hierarchy representation cannot efficiently or correctly serve the required ancestor, descendant or subtree operations.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'The hierarchy uses a representation chosen by convention rather than its real traversal and mutation requirements. For example, an adjacency list is consumed through fixed-depth joins or repeated per-node queries despite a variable-depth contract, or nested sets are selected for a frequently reparented hierarchy.',
    consequences:
        'Deep nodes may disappear from results; iterative traversal can impose repeated round trips or load an unnecessarily large collection; unsuitable mutation strategies amplify writes or leave inconsistent hierarchy state.',
    detection:
        'Identify required depth, ancestor/subtree reads, reparenting and deletion semantics. Inspect recursive query support and actual plans, traversal round trips, subtree coverage and cycle/orphan handling. Confirm a reproducible missing result, broken invariant or material cost at representative depth; parent_id alone is not evidence.',
    remediation:
        'Keep adjacency lists with suitable indexes and recursive CTEs where they meet the workload. Evaluate closure tables for frequent transitive queries, materialized paths for appropriate prefix/breadcrumb workloads, or nested sets for read-heavy stable trees. Preserve hierarchy integrity, transactionally maintain derived paths and test reparenting, deletion and cycle prevention.',
    exceptions:
        'Shallow or bounded hierarchies, direct-parent reads and well-performing recursive queries justify adjacency lists. Path or closure storage has maintenance/storage trade-offs; a more elaborate representation is not intrinsically better.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
