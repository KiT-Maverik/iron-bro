import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'premature-coupling-of-service-extraction-and-data-migration',
    name: 'Premature Coupling of Service Extraction and Data Migration',
    summary:
        'A monolith is decomposed into tentative services and their persistent data is relocated at the same time, making later boundary corrections require avoidable repeated migrations.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['backend', 'database'],
    architectureStyles: ['microservices'],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `During incremental extraction of a monolith, service responsibilities are still being discovered, but the migration process immediately partitions or relocates the corresponding persistent data. If tentative services are then split or consolidated, the same records, ownership constraints and references must be moved or rewritten again. The problem is **unnecessary repeated high-risk data migration driven by unvalidated service boundaries**, not the mere use of databases per service.`,
    consequences: `- Repeated backfills, dual-write windows and referential-integrity changes enlarge the risk of missing, duplicated or inconsistent data.
- Service-boundary experiments become slow and expensive because each revision requires a coordinated schema and data cutover.
- Integration and rollback complexity can dominate the incremental migration effort.`,
    detection: `- Inspect the monolith-extraction plan, service/module boundaries, migration scripts, data-ownership documentation and changed schema/replication contracts. Establish that the data move is part of an evolving service split, rather than a stable agreed domain boundary.
- Trace whether service boundaries have already required multiple data reallocations or are expected to change while the associated data has no independent continuity strategy.
- Look for evidence that responsibilities, consumers and transaction ownership are still unsettled, then compare the cost of the proposed early data isolation with its operational or regulatory benefits. A single migration or a service owning its data is **not** by itself an issue.
- If the plan or domain evolution is not repository-visible, ask for it instead of inferring an error from separate databases.`,
    remediation: `Where the boundary is genuinely provisional, first extract cohesive functionality behind an explicit contract, use a controlled transitional data-access boundary, and finalize data ownership after observing actual responsibilities and dependencies. Plan eventual independent storage using verified backfills, read/write cutover, reconciliation, rollback and schema compatibility; avoid indefinite ungoverned shared-table writes. If the data boundary is already stable or immediate isolation is required, migrate it together with functionality and mitigate cutover risk rather than delaying by rule.`,
    exceptions: `A confirmed bounded context, strict tenancy or security isolation, independent scaling, regulatory partitioning, or a small low-risk migration may justify moving data immediately. Temporary shared storage is itself a trade-off: it couples releases to schema changes and must have clear owners, limits and an exit plan.`,
    supportingPublications: ['microservices-antipatterns-pitfalls'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['microservices-antipatterns-pitfalls'] as const satisfies readonly SignalSetSlug[];
export default signal;
