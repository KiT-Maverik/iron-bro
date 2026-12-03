import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/sql-antipatterns/SQLA-020.md; source-only identifier not persisted. */
const signal = {
    slug: 'implicit-sql-column-contract-depends-on-physical-schema',
    name: 'Implicit SQL Column Contract Depends on Physical Schema',
    summary:
        'A read or write depends on implicit column order, count or names, making routine schema changes alter behavior without an explicit contract.',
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
        'An INSERT omits the target columns or a wildcard projection is consumed by ordinal position or exposed as a fixed public shape. Table schema changes or duplicate result names can silently change which values are read or written, even when the SQL still executes.',
    consequences:
        'Adding or rearranging columns can break inserts or map values to wrong fields; joined duplicate names can overwrite values in some drivers. Newly added fields can accidentally become part of an externally visible contract.',
    detection:
        "Inspect any explicit positional contract before reporting. Inspect positional inserts, INSERT SELECT mappings, wildcard projections, ordinal row access and driver result mapping. Trace the consumer's actual output contract and reproduce a plausible additive/reordered schema change or ambiguous joined result name. Confirm a dependency on physical layout or unintended output shape rather than merely detecting SELECT *.",
    remediation:
        'Explicitly name target and source columns for durable statements; alias ambiguous outputs and map results by a stable named contract. Use deliberate DTO projections at boundaries. Test additive schema changes and migration compatibility; review generated SQL if an ORM manages mapping.',
    exceptions:
        'Ad hoc inspection, controlled bulk imports with a versioned column-order contract, or stable ORM-managed complete-entity mappings can be legitimate. COUNT(*) is not a wildcard projection defect. DB-003 covers excess data cost; SE-013 covers actual inappropriate exposure; report the specific mechanism.',
    supportingPublications: ['refactoring-databases', 'sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases', 'sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
