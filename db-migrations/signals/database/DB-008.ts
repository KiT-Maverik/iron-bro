import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-008.md; historical label DB-008 is not a database key. */
const signal = {
    slug: 'database-non-compatible-online-schema-transition',
    name: 'Non-Compatible Online Schema Transition',
    summary: 'A live schema or data-model migration breaks old and new application versions during rolling deployment.',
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
        'A migration renames/removes a field, changes meaning or shifts the source of truth before all active readers and writers are compatible. A single-step change assumes synchronized deployment that production does not provide.',
    consequences:
        '- Mixed-version traffic fails or silently writes incompatible state.\n- Rollback becomes unsafe after destructive schema changes.',
    detection:
        '- **Persisted-field round-trip (Kleppmann, Chapter 4):** With old and new application versions live simultaneously, write a record using the newer version with an additional compatible field. Then have the older version read, modify an unrelated known field, and re-encode/write the record. Verify that the previously unknown field survives and retains its meaning. This is distinct from merely checking whether both versions can initially parse the row; prefer API-036 when the actual boundary is a full HTTP resource replacement.\n\n- Check that an application or migration framework verifies its actual supported schema and data-**semantics** versions before serving; a matching table shape alone does not ensure compatibility if the interpretation of rows changed. During expand/rollout/contract, test both old and new writers/readers and rollback targets before removing temporary bridges, constraints or columns.\n- Map which application, worker and background-job versions coexist during the migration, and whether each version can read/write both the old and expanded schema. Inspect deployment order, schema changes and rollback points before and after cutover.\n- For a representative row, trace how data created or updated by the old version is read by the new one and vice versa. Check destructive column removal, new required fields, meaning changes, dual-write divergence and stale clients during rolling deployment.\n- Reproduce a safe mixed-version deployment or simulate the compatibility matrix in integration tests. Only report when live overlap or zero-downtime support is part of the deployment contract; a coordinated maintenance shutdown may legitimately allow an incompatible step.\n\n**Transition synchronization audit (Ambler and Sadalage, Chs. 2, 3 and 5):** If old and new representations remain writable, follow inserts, updates and deletes initiated by _each_ client version through every trigger, view or synchronization adapter. Verify that neither side silently loses writes, creates recursive trigger loops, deadlocks under realistic contention or leaves inconsistent values. The 2006 book prefers triggers but itself lists their performance, recursion and locking risks; the correct mechanism depends on the engine, workload, availability requirements and available CDC/compatibility tooling.\n\n**Stored routine evolution (Ambler and Sadalage, Ch. 10):** In addition to column/table changes, track active consumers of stored procedure signatures (parameter count, order, names and semantics). Verify a compatible adapter or versioned routine for concurrently deployed clients before removing the old signature; merely compiling the new client does not prove safe rollout.',
    remediation:
        "- Stage the transition with an expand/migrate/contract sequence or equivalent. Introduce a backward-compatible schema, deploy readers/writers that tolerate both forms, populate and verify new data, then switch the authoritative read path.\n- Retain old columns and dual-write or translation logic until every required producer, consumer and rollback target is compatible. Remove obsolete schema and compatibility code only after observed usage and a documented cutover decision.\n- Test mixed-version read/write behavior, rollback boundaries and destructive cleanup separately. Keep lock duration and migration operational load within the deployment's availability budget.",
    exceptions:
        '- A deliberately coordinated maintenance window or isolated single-version database may permit a one-step replacement where no old readers or writers remain active.\n- Not every schema alteration needs a multi-stage transition: additive, truly backward-compatible changes can be deployed directly after confirming actual consumer behavior.',
    supportingPublications: [
        'designing-data-intensive-applications',
        'refactoring-databases',
        'stripe-blog-online-migrations',
        'release-it-1e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-stripe',
    'designing-data-intensive-applications',
    'refactoring-databases',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
