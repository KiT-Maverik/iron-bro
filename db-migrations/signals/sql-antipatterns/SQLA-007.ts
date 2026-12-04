import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/sql-antipatterns/SQLA-007.md; independently assigned editorial identity. */
const signal = {
    slug: 'polymorphic-references-without-enforced-target-identity',
    name: 'Polymorphic References Without Enforced Target Identity',
    summary:
        'A type discriminator and shared identifier reference different tables without preserving the required target identity and relationship cardinality.',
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
        'A relational association stores a target type and ID instead of an enforceable reference to a single target relation. The discriminator determines which table owns the ID, but the schema does not establish that the selected parent exists or that exactly the intended association is present.',
    consequences:
        'Incorrect type/ID combinations or deleted targets can leave invalid references. Identical IDs in different tables can produce wrong joins when the discriminator is omitted. Adding target types can require changes to multiple query paths.',
    detection:
        'Check whether the same scalar ID can denote different target domains and whether the discriminator is consistently required to interpret it.\n\nInspect columns such as target_type/target_id, ORM polymorphic relations, migrations and generated SQL. Trace parent validation, deletes, discriminator restrictions and all writers. Test overlapping IDs across parent tables, unknown types, missing parents and exclusivity where required. Confirm an actual unenforced invariant or material query burden; do not flag polymorphism alone.',
    remediation:
        'Consider a shared supertype table with a foreign key from the referencing entity and correctly constrained subtypes. Alternatively use explicit per-target association tables or nullable foreign keys with an exclusive-choice constraint where supported. Separate association tables need additional enforcement if exactly one target across tables is mandatory. Migrate and validate type/ID pairs before removing old fields.',
    exceptions:
        'An intentionally extensible plugin model, external targets or an ORM with demonstrably adequate integrity enforcement may justify the design. A discriminator over a single referenced table with effective constraints is not this problem. Report SQLA-005 instead if the sole issue is an ordinary missing foreign key.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
