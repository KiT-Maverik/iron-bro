import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed signal from signals/sql-antipatterns/SQLA-008.md; identity assigned by PostgreSQL on import. */
const signal = {
    slug: 'repeated-columns-for-variable-cardinality-values',
    name: 'Repeated Columns for Variable-Cardinality Values',
    summary:
        'Numbered or repeated columns represent an arbitrarily sized collection of equivalent values instead of independently addressable rows.',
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
        'A table encodes a variable collection using sibling columns such as tag1, tag2, tag3. These fields have the same semantics but their position determines where a value happens to be stored.',
    consequences:
        'The schema imposes an arbitrary capacity; filtering, counting, uniqueness and deletion require repeated expressions across columns. Adding capacity forces schema and consumer changes, and unused slots can introduce ambiguity.',
    detection:
        'Look for numbered columns of the same type, repeated OR predicates or code scanning slots. Determine whether the fields represent interchangeable items or distinct named roles. Check actual maximum cardinality, membership queries, duplicate rules and how a new value is inserted or removed. Confirm mismatch with required variable cardinality or constraints.\n\nFigure A.2 illustrates separating repeating groups into child rows; fixed semantically distinct roles are not repeating groups.',
    remediation:
        'Use a dependent table with a foreign key to the parent and suitable uniqueness, value and ordering constraints. For many-to-many links use an association table. Backfill nonempty slots, preserving order only when meaningful; validate duplicates and compare counts before switching reads.',
    exceptions:
        'Fixed semantically distinct roles such as creator, approver and assignee, or inherently fixed coordinate dimensions, may appropriately be columns. A fixed-size ordered representation can be valid if that is an actual stable domain requirement. SQLA-001 covers delimited strings; report one underlying collection-modeling defect.',
    supportingPublications: ['refactoring-databases', 'sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases', 'sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
