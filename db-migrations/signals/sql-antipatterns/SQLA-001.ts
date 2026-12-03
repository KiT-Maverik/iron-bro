import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/sql-antipatterns/SQLA-001.md; independently assigned editorial identity. */
const signal = {
    slug: 'delimited-relational-references-in-a-single-column',
    name: 'Delimited Relational References in a Single Column',
    summary:
        'A delimited string encodes individually queryable relational references that should be represented as rows.',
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
        'A column stores several foreign identifiers or independently managed scalar values as a comma-delimited string. Application code splits and rewrites the string rather than maintaining each relationship as a separately addressable fact.',
    consequences:
        'Individual references cannot be protected by ordinary foreign keys or uniqueness constraints; delimiter parsing and length limits introduce ambiguous values, lost updates and expensive membership joins.',
    detection:
        'Inspect migrations and ORM mappings for plural IDs in text columns; trace split/join, substring predicates and read-modify-write operations. Establish whether each member is independently queried, updated, counted or subject to referential integrity. Verify concrete integrity or workload requirements rather than treating all serialized data as suspect.\n\nFigure A.2 illustrates the same independently addressable collection as repeated columns or a delimited cell; choose the signal matching the actual representation.',
    remediation:
        'Model many-to-many relationships with an intersection table and appropriate foreign keys plus a unique pair or composite primary key; for dependent values, use a child table with suitable constraints. Backfill parsed values, quarantine malformed or dangling references, verify counts and migrate reads/writes safely.',
    exceptions:
        'For repeated equivalent numbered columns rather than serialized strings, SQLA-008 provides more precise detection. Do not report both for a single collection-modeling defect.\n\nOpaque source payloads or intentionally cached/exported strings that are consumed as a whole are valid. Native collection types may fit independent non-relational values when membership, validation and update semantics are adequate; do not prohibit them mechanically.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
