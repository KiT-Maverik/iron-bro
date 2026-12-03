import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/sql-antipatterns/SQLA-003.md; independently assigned editorial identity. */
const signal = {
    slug: 'surrogate-key-without-required-domain-uniqueness',
    name: 'Surrogate Key Without Required Domain Uniqueness',
    summary:
        'A generated row identifier exists but the database permits duplicate logical entities or associations forbidden by the domain.',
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
        'A generated primary key identifies each physical row while a business identifier or relationship tuple that must be unique has no corresponding database constraint. A join table can therefore hold the same relationship more than once.',
    consequences:
        'Duplicate associations distort counts and joins; concurrent inserts can bypass application-only duplicate checks; redundant keys and indexes may add needless storage when no separate row identity is needed.',
    detection:
        "Inspect primary keys, UNIQUE constraints and association-table migrations. Identify the actual business identity, including tenant scope, null semantics and whether multiple historical associations are allowed. Demonstrate that two prohibited equivalent rows can be inserted with different surrogate IDs. A generic id column is not itself evidence.\n\nThe source's surrogate-key example retains a unique index on the original composite natural key. When replacing a natural PK, verify that independently required business uniqueness survives; generated IDs do not enforce it by themselves.",
    remediation:
        'Enforce the actual invariant with an appropriate composite primary key or unique constraint. Keep surrogate identity when referenced externally or needed by the ORM; otherwise consider a composite or stable natural key. Deduplicate existing rows using domain rules before adding constraints; test concurrent insertion.',
    exceptions:
        'Generated identifiers are appropriate for mutable, long or externally referenced natural keys. Repeated associations may represent legitimate history, quantities or distinct events; model their identity accordingly. Consistent id naming alone is a style choice.',
    supportingPublications: ['designing-data-intensive-applications', 'refactoring-databases', 'sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'designing-data-intensive-applications',
    'refactoring-databases',
    'sql-antipatterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
