import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed signal from signals/sql-antipatterns/SQLA-012.md; identity assigned by PostgreSQL on import. */
const signal = {
    slug: 'redundant-or-unjustified-database-index-maintenance',
    name: 'Redundant or Unjustified Database Index Maintenance',
    summary:
        'Indexes consume material storage and write work without supporting an observed query, constraint or justified workload.',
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
        'Indexes are added indiscriminately, including duplicate key indexes or overlapping combinations, without understanding the read workload, write rate and constraints. Their upkeep becomes a continuing cost even if they provide no meaningful benefit.',
    consequences:
        'Inserts, updates and deletes pay additional maintenance cost; storage, cache pressure and index maintenance can grow. A large index portfolio can obscure which indexes actually address costly queries.',
    detection:
        'Inspect actual database index definitions, including uniqueness, ordering, predicates, included columns, operator classes and indexes created for constraints. Compare with representative execution plans, usage statistics over a meaningful interval, write workload and maintenance costs. A zero usage counter or shared leading columns alone is insufficient; confirm semantic redundancy or sustained cost without an operational purpose.',
    remediation:
        'Use workload measurement, plan inspection and representative experiments to nominate, test and retain beneficial indexes. Remove demonstrably redundant or unused indexes through a safe migration after checking constraints and rare critical workloads; benchmark write and read impact and keep a rollback plan. Rebuild or reorganize only where engine-specific evidence supports it.',
    exceptions:
        'New systems with unknown workloads may reasonably start with a conservative estimate. Rare disaster-recovery, reporting or integrity-enforcing indexes can be essential. A wider index does not automatically replace a narrower index. DB-005 addresses an actual query-plan mismatch, not independent write overhead.',
    supportingPublications: ['refactoring-databases', 'sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases', 'sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
