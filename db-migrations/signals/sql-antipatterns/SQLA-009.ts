import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed signal from signals/sql-antipatterns/SQLA-009.md; identity assigned by PostgreSQL on import. */
const signal = {
    slug: 'schema-objects-proliferate-with-ordinary-data-values',
    name: 'Schema Objects Proliferate With Ordinary Data Values',
    summary:
        'New periods, tenants or other ordinary attribute values require manually cloning tables or columns rather than extending a stable logical data model.',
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
        'The application encodes an expanding data dimension into physical table or column names, for example annual revenue columns or independently managed year tables. Normal growth requires repeated DDL and application routing or cross-table query changes.',
    consequences:
        'New periods can fail until schema objects exist; copies can drift in constraints or indexes; moving rows and enforcing identity across tables becomes complicated. Cross-period reporting and schema maintenance require repeated coordination.',
    detection:
        'Inspect DDL patterns, dynamic table selection and repetitive migrations. Trace how a new period or dimension member is introduced and how corrections, global uniqueness, cross-slice reports and schema changes work. Check whether a logical partition abstraction already handles routing and constraints; confirm unnecessary schema growth or broken operational invariants.',
    remediation:
        'Store the dimension as data in a stable logical table or dependent rows with appropriate keys and indexes. Evaluate native partitioning for measured workload needs or vertical partitioning for independently accessed large attributes. When migrating, validate slice coverage, global identity, routing and query equivalence.',
    exceptions:
        'Managed partitions, deliberate archiving, regulated tenant isolation or justified sharding may require separate physical objects. Evaluate routing, lifecycle automation and the actual global-query contract rather than banning physical separation. SQLA-008 covers numbered interchangeable slots; use this signal for unbounded data-driven schema proliferation.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
