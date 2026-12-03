import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-003.md; historical label DB-003 is not a database key. */
const signal = {
    slug: 'database-unnecessary-wide-database-projection',
    name: 'Unnecessary Wide Database Projection',
    summary: 'Queries retrieve columns or related entities far beyond what their consumer needs.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A hot read path selects entire objects, large blobs, or deeply nested relations when the response or calculation reads only a few fields. The extra materialization is demonstrably costly at expected scale.',
    consequences:
        '- Higher I/O, network transfer and serialization cost.\n- Accidental coupling to internal persistence data and more expensive data access.',
    detection:
        "- **Document-versus-column access check (Kleppmann, Chapters 2–3):** For broad document reads and analytical scans alike, check whether the engine can retrieve only required fields/columns or whether serialization and storage layout force reading substantially more. A large document does not prove this issue when the engine supports efficient field projection; compare effective bytes/columns read with the hot path's actual needs. Distinguish oversize aggregate mutation in DDIA-003 from this read-projection problem.\n\n- Compare actual selected columns/relations against fields consumed in the same path; inspect generated SQL and query statistics.\n- Identify large or repeated payloads rather than flagging all `select *` usage categorically. Check whether new columns introduce unnecessary large or sensitive values, even when the consumer remains unchanged. SQLA-020 covers positional/schema-contract fragility; SE-013 covers actual inappropriate disclosure.\n- Confirm selectivity, data shape and measured or plausible impact before reporting.",
    remediation:
        '- Use field-level projection or narrower query DTOs, and load expensive relations only when actually required.\n- Avoid fragmenting access into many extra queries; weigh projection against query count.',
    exceptions:
        '- Small, stable entities, cache-warming jobs or complete-entity operations may justify broad selection.',
    supportingPublications: [
        'designing-data-intensive-applications',
        'learn-microsoft-en-us-ef-core-performance-efficient-querying',
        'prisma-docs-orm-v7-prisma-client-queries-advanced-query-optimization-performance',
        'sql-antipatterns',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-microsoft',
    'company-prisma',
    'designing-data-intensive-applications',
    'sql-antipatterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
