import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/sql-antipatterns/SQLA-004.md; independently assigned editorial identity. */
const signal = {
    slug: 'persistent-entity-rows-without-stable-key',
    name: 'Persistent Entity Rows Without Stable Key',
    summary: 'A relational entity that needs unique row identity or references has no enforced stable candidate key.',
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
        'A persistent relational entity is modeled without a primary key or equivalent non-null uniqueness guarantee even though application operations need to identify specific rows, prevent duplicate logical records or reference them.',
    consequences:
        'Updates and deletes may affect multiple indistinguishable rows; duplicates can be hard to reconcile; dependent relationships and ORM identity handling become unreliable.',
    detection:
        'Inspect effective DDL and database catalog, not just ORM annotations. Trace how rows are read, updated, deleted or referenced; determine the intended unique identity and whether existing non-null unique constraints already enforce it. Demonstrate ambiguous addressing or prohibited duplicates from schema evidence or with a disposable test database; never insert artificial duplicates into production to prove a point.',
    remediation:
        'Choose an immutable-enough natural, compound or generated key that fits the entity. Clean existing duplicates and ensure non-null semantics before applying the key; verify all reference paths and migrations.',
    exceptions:
        'Staging tables, transient import buffers, append-only multisets or views that intentionally permit indistinguishable rows may not require a primary key. An equivalent enforced candidate key may satisfy the actual requirement even if a specific PRIMARY KEY declaration is absent.',
    supportingPublications: ['refactoring-databases', 'sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases', 'sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
