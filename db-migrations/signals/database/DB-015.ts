import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-015.md. Historical DB-015 is not a database key. */
const signal = {
    slug: 'database-column-meaning-depends-on-unrelated-entity-role',
    name: 'Column Meaning Depends on Unrelated Entity Role',
    summary:
        "One persistent column represents incompatible business attributes depending on a row's role or discriminator, weakening their independent invariants.",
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
        "A single physical field stores distinct domain facts selected by another field: for example, a person's date field is a birth date when the row is a customer but an employment start date when the row is an employee. Queries and updates must interpret the same value differently, and a person occupying both roles may be unable to represent both facts.",
    consequences:
        '- Presence, validation, units, and lifecycle constraints become conditional and easily misapplied.\n- A new role or simultaneous roles cannot be represented without exceptional application logic or data loss.\n- Reporting and maintenance queries may inadvertently treat one meaning as another.',
    detection:
        'Inspect schema/ORM mappings and conditional reads or writes driven by type, role, or status. Identify **two independent business facts** competing for one column; reproduce a legitimate domain state that requires both values or different constraints. Check whether the field represents a documented discriminated union with genuinely mutually exclusive alternatives rather than conflated facts. SQLA-001 concerns lists embedded in strings, SQLA-006 concerns EAV stores, and SQLA-008 concerns repeated columns; avoid duplicate findings.\n\n**Split-column check:** A proposed split should create independent facts with different constraints or legitimate simultaneous values. Confirm the supposed overloaded meanings in current writers before adding columns; splitting an already cohesive full name or an opaque string solely for normalization is not automatically beneficial.',
    remediation:
        'Model independent attributes separately, potentially in role-specific tables joined to a common identity. Backfill using explicit domain mappings; distinguish unknown historical values from legitimate nulls, and validate old/new readers before retiring the shared column. Preserve type and constraint enforcement where possible.',
    exceptions:
        'A compact tagged union is appropriate when variants are genuinely mutually exclusive, share compatible invariants, and the discriminator is enforced and interpreted consistently. A nullable field alone is not evidence of this problem.',
    supportingPublications: ['refactoring-databases'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases'] as const satisfies readonly SignalSetSlug[];
export default signal;
