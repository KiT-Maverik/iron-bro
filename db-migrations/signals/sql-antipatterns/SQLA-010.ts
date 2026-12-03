import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed signal from signals/sql-antipatterns/SQLA-010.md; identity assigned by PostgreSQL on import. */
const signal = {
    slug: 'mutable-business-vocabulary-embedded-in-database-schema',
    name: 'Mutable Business Vocabulary Embedded in Database Schema',
    summary:
        'A value set intended to evolve as business data requires schema changes because it is encoded as a fixed database enumeration or literal constraint.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A column's allowed choices are defined in ENUM, a literal CHECK list or equivalent metadata even though authorized business changes must add, deactivate or annotate choices independently of software releases.",
    consequences:
        'Routine changes require migrations and coordinated deployments; application lists may drift from database rules; deleting obsolete choices can invalidate historical records or obscure their meaning.',
    detection:
        'Inspect allowed-value DDL, application constants and historical changes. Establish who owns the vocabulary, how often it changes and whether old values must remain visible but unavailable for new records. Check actual migration impact, database engine behavior and whether the domain requires independent configuration. A fixed enum by itself is not evidence.',
    remediation:
        'For genuinely mutable reference data, use a lookup table with a stable key and foreign key, adding active/retired flags or other metadata as needed. Keep historical references valid and enforce eligibility for new assignments separately; derive UI choices from the canonical source. Coordinate behavioral changes and migration compatibility; a lookup row alone does not implement a new workflow state.',
    exceptions:
        'Stable closed sets and code-defined state machines with transitions tied to releases can legitimately use enums or CHECK constraints. Cross-field CHECK rules remain valuable. Do not replace stable domain invariants with arbitrary runtime configuration. AR-015 covers independent copies of the same vocabulary when drift is the actual issue.',
    supportingPublications: ['refactoring-databases', 'sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases', 'sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
