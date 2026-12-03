import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-001.md; historical label DB-001 is not a database key. */
const signal = {
    slug: 'database-n-plus-one-database-query-pattern',
    name: 'N+1 Database Query Pattern',
    summary:
        'A collection-loading path makes one additional database query per item instead of batching related retrieval.',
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
        'A list endpoint or resolver first fetches N parent records, then issues one dependent query per item. The number of round trips scales with result size, even when a bounded join, batch query, or data loader could serve the same access pattern.',
    consequences:
        '- Database latency and connection load grow with collection size.\n- Slow behavior hides in small fixtures and becomes visible under production-sized input.',
    detection:
        '- Trace the request path, including ORM lazy-loading and GraphQL resolvers; count actual database calls while increasing parent count.\n- Confirm repeated queries differ primarily by one parent key and that they occur in a latency-sensitive or high-volume path.\n- Distinguish true N+1 from intentional batched or cached lookup; inspect ORM-generated SQL rather than relying on loop syntax alone.\n\n- A hierarchy walker that queries children separately for every visited node is a concrete variant when the observed call count scales with nodes. Distinguish this from SQLA-002: report the actual round-trip issue once, not both signals for the same root defect.',
    remediation:
        '- Batch related keys, use appropriate eager loading or a bounded join, or employ an application data loader; measure before and after.\n- Avoid replacing N+1 with an enormous join that duplicates rows or selects excessive columns.',
    exceptions:
        '- Small bounded sets, deliberate streaming, or independent remote consistency requirements may justify per-item reads; verify actual impact.',
    supportingPublications: [
        'planetscale-blog-what-is-n-1-query-problem-and-how-to-solve-it',
        'learn-microsoft-en-us-ef-core-performance-efficient-querying',
        'prisma-docs-orm-v7-prisma-client-queries-advanced-query-optimization-performance',
        'sql-antipatterns',
        'release-it-1e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-microsoft',
    'company-planetscale',
    'company-prisma',
    'release-it-1e',
    'sql-antipatterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
