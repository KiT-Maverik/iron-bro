import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/sql-antipatterns/SQLA-024.md; source-only identifier not persisted. */
const signal = {
    slug: 'database-schema-changes-lack-versioned-reproduction',
    name: 'Database Schema Changes Lack Versioned Reproduction',
    summary:
        'Durable schema changes are applied manually without a versioned, reproducible representation or controlled migration history.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A project's maintained database schema, constraints, views, triggers or procedures evolve through direct edits or ad hoc SQL that is not captured in the authoritative release artifacts. Application versions cannot be reliably matched to database definitions.",
    consequences:
        'Development, testing and production databases may diverge; fresh installation and recovery cannot reliably reconstruct the expected schema; changes escape normal review.',
    detection:
        "Inspect repository migration history, schema-as-code definitions, deployment pipeline and database change process. Compare a clean build from the authoritative artifacts with the intended deployed schema, including database-side code. Confirm missing or untracked changes; do not infer absence merely because migrations are generated or managed elsewhere.\n\n**Reference-data reproducibility (Khorikov, Ch. 10):** Alongside tables, constraints, views and stored procedures, identify application-required lookup/reference rows that a fresh schema needs to function. Determine whether their authoritative values and installation/update lifecycle are versioned with the database release, and whether a clean disposable deployment reproduces both structure and required fixed data. A developer-maintained 'model database' whose edits are not captured in reviewed artifacts prevents reproducible historical states. Migration-based delivery is one good choice, not an unconditional ban on controlled, versioned declarative schema management. Do not confuse ordinary user-editable records with immutable release reference data.\n\n**Multi-team migration ordering (Ambler and Sadalage, Chs. 3–5):** Check that migration identifiers are unique across teams and applied in a stable, explicitly validated order. A single 'current schema version' integer does not by itself prove that independent branches applied the same set of scripts. Compare actual applied history or equivalent manifest with the release's expected changes, including data migrations, reference rows, triggers and view definitions. A fresh-environment rebuild and an upgrade from a supported previous version should converge to the intended schema; an approved versioned declarative process is an acceptable alternative to per-change scripts.\n\n**Versioned data transformations (Ambler and Sadalage, Ch. 11):** A release may depend on authoritative seed/reference data inserts or updates as well as schema DDL. Check that required reference data, dependency ordering and transformation steps are reproducible in both fresh installs and upgrades, and that scripts safely handle repeat application where the release contract requires it. Distinguish stable application-owned lookup rows from user-managed business data. DB-024 covers separate concerns with the affected row _scope_ and verification.",
    remediation:
        'Capture schema and database-side logic in versioned authoritative definitions or migrations, review changes with application changes, and verify reproducible installation and upgrades in a disposable database. Use controlled roll-forward or tested rollback procedures as appropriate to the data-loss risk.',
    exceptions:
        'A managed external database can have an independently governed, versioned change process; ephemeral exploratory databases may not require durable history. CA-034 addresses generated migration files excluded from review, while DB-008 addresses incompatible online transitions.',
    supportingPublications: ['refactoring-databases', 'unit-testing-principles-practices-patterns', 'sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'refactoring-databases',
    'sql-antipatterns',
    'unit-testing-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
