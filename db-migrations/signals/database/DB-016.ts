import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-016.md. Historical DB-016 is not a database key. */
const signal = {
    slug: 'database-multipurpose-table-conflates-distinct-domain-entities',
    name: 'Multipurpose Table Conflates Distinct Domain Entities',
    summary:
        'A shared relational table represents entities with materially different attributes or lifecycle rules without safely enforcing their differences.',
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
        'One table stores several entity kinds whose mandatory attributes, relationships, or lifecycles differ (for example, individuals and corporations in a single customer table). The row type controls which columns are meaningful, but the schema or access layer does not reliably enforce the distinct rules, leaving invalid combinations or unnecessary conditional joins.',
    consequences:
        '- Entity-specific constraints can be bypassed or become unwieldy; invalid or partially populated rows accumulate.\n- Queries can apply fields or associations belonging to a different entity kind.\n- New variants force changes to a shared table and unrelated consumers.',
    detection:
        'Inspect discriminator columns, large clusters of type-specific nullable fields, conditional validation and ORM inheritance. Establish actual subtype invariants and test representative invalid combinations. Confirm whether the database has sufficient conditional CHECK constraints or application guarantees; do not flag a table merely for heterogeneous rows or number of columns. This is different from SQLA-006 (generic EAV rows) and SQLA-028 (duplicated functional dependencies).\n\n**Merge/split trade-off:** A table may intentionally be split to protect sensitive attributes or avoid large payloads on common reads; a one-to-one join is not by itself a smell. Conversely, co-located subtype columns are not automatically defective when constraints and real usage justify them.',
    remediation:
        'Where distinct invariants are not safely enforceable, separate shared identity from subtype-specific attributes or choose an appropriate inheritance representation. Define type-dependent constraints and explicit mappings; migrate incrementally, reconcile orphaned or inconsistent records, and verify consumers during cutover.',
    exceptions:
        'Single-table inheritance can be a deliberate, efficient representation for a closed, cohesive subtype hierarchy when constraints, indexing, nullability, and query semantics are explicit. A wide, sparse table alone is insufficient evidence of defective design.',
    supportingPublications: ['refactoring-databases'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases'] as const satisfies readonly SignalSetSlug[];
export default signal;
