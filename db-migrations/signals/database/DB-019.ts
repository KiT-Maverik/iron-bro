import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-019.md. Historical DB-019 is not a database key. */
const signal = {
    slug: 'database-soft-delete-lifecycle-contract-is-bypassed',
    name: 'Soft-Delete Lifecycle Contract Is Bypassed',
    summary: 'Read or mutation paths bypass the documented active-versus-deleted contract for soft-deleted records.',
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
        'A table uses an `isDeleted` flag, `deletedAt` timestamp, or equivalent tombstone to represent logical removal, while one or more ordinary read/write paths continue to treat tombstoned rows as active. Other paths may still execute physical `DELETE` statements despite a required retention policy. The persistent row is intentional; **inconsistent visibility or lifecycle handling** is the design weakness.',
    consequences:
        'Deleted users, products or associations can reappear in active lists, counts and authorization checks; updates may silently modify tombstoned records or incorrectly reactivate them. Uniqueness and recreation behavior can diverge across write paths, while physical-delete bypasses can destroy data that retention policy requires.',
    detection:
        '- Identify the authoritative soft-delete field and its states, including default values and whether `NULL` means active, deleted or unknown.\n- Trace normal list, detail, join, count, lookup, uniqueness, update and delete paths (including raw SQL and background jobs). Verify whether each path is intended to include tombstones.\n- Check ORM default scopes, views, read methods or centrally enforced repository predicates; test a tombstoned row in representative queries and mutation paths. Distinguish explicit administrative/audit/history reads from ordinary active-record reads.\n- Report specific omitted visibility or lifecycle enforcement, not simply the existence of a soft-delete flag. REL-006 concerns **retention-driven unbounded growth**, not this contract inconsistency.',
    remediation:
        'Centralize the active-row predicate in a reliable query boundary (scoped repositories, views or equivalent), while providing explicit audited access to historical rows. Make creation, deletion, restoration, uniqueness and association rules deliberate and test them through every legitimate access path. Ensure physical purging is separate and policy-controlled when required.',
    exceptions:
        "Some systems intentionally expose tombstoned records in audit, sync, conflict-resolution or historical views. Soft deletion does not imply a universal query filter: verify each consumer's contract. Partial unique indexes and versioned logical identities may be legitimate ways to support re-creation.",
    supportingPublications: ['refactoring-databases'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases'] as const satisfies readonly SignalSetSlug[];
export default signal;
