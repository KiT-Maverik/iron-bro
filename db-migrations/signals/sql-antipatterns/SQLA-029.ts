import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/sql-antipatterns/SQLA-029.md; source-only identifier not persisted. */
const signal = {
    slug: 'independent-many-to-many-relationships-share-one-intersection-table',
    name: 'Independent Many-to-Many Relationships Share One Intersection Table',
    summary:
        'Several independently varying relationship sets are encoded as one tuple, introducing redundant combinations or losing facts.',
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
        'A single association table stores independent relationships such as reporters, assignees and reviewers of the same item in one row. Unrelated sets are forced to share row cardinality, nullable slots or combinations; another variant conflates eligibility for a product with current work assignments.',
    consequences:
        'The model may require redundant combinations, fabricate missing values or prevent recording a valid relationship independently of another. Deleting one relationship can inadvertently remove another fact.',
    detection:
        'Determine the predicate represented by each association and whether sets vary independently. Test unequal cardinalities, empty sets and independent insert/delete operations. Examine multivalued and join dependencies; confirm that decomposition preserves intended facts and does not generate spurious tuples. A ternary relationship is not inherently invalid.',
    remediation:
        'Represent independent facts in separate association tables with appropriate keys and references. Where a genuine higher-arity relationship is necessary, retain its tuple identity and constraints. Test lossless reconstruction and eligibility versus actual assignment, and validate data during migration.',
    exceptions:
        'A true ternary relationship, such as a specific engineer assigned to a specific task for a specific product where the combination is meaningful, should remain a tuple. Denormalized read models may be acceptable with controlled derivation. SQLA-001/008 concern repeated values in columns, not merged independent associations.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
