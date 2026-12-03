import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/sql-antipatterns/SQLA-028.md; source-only identifier not persisted. */
const signal = {
    slug: 'repeated-relational-facts-violate-functional-dependencies',
    name: 'Repeated Relational Facts Violate Functional Dependencies',
    summary:
        "A writable relation stores the same fact under multiple keys because attributes depend on a different determinant than the row's intended identity.",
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
        "A relation stores attributes determined by a proper subset of a candidate key, by a non-key determinant, or by another determinant that is not a superkey. For example, a customer's current email is independently writable on many orders even though it is a fact about the customer, not the order.",
    consequences:
        'Partial updates can produce conflicting values for the same fact; inserts may require unrelated data and deletion of the last dependent row can lose a fact that should survive.',
    detection:
        'Identify candidate keys and real functional dependencies from domain rules, not just coincidental equality in sample data. Locate independently writable copies and demonstrate a possible update, insert or delete anomaly. Distinguish historical snapshots, materialized projections and facts with genuinely different meanings. Consider all candidate keys when assessing BCNF.',
    remediation:
        'Decompose into relations whose keys match the determinants, using appropriate keys and references; verify lossless reconstruction and preservation of required dependencies. Where a measured denormalized representation is justified, define canonical ownership, update coordination and consistency checks. Migrate conflicting copies using domain rules.',
    exceptions:
        'Historical invoice addresses, immutable event snapshots, derived caches and measured denormalization can legitimately duplicate values with different semantics or controlled synchronization. AR-015 covers generic multiple sources of truth; report this narrower relational mechanism once. Do not require a specific normal form without evidence of a relevant anomaly.',
    supportingPublications: ['refactoring-databases', 'sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases', 'sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
