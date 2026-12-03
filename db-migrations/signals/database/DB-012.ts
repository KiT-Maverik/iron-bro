import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-012.md; historical label DB-012 is not a database key. */
const signal = {
    slug: 'database-inconsistent-snapshot-across-split-relation-queries',
    name: 'Inconsistent Snapshot Across Split Relation Queries',
    summary:
        'Multiple queries assembling one logical entity graph can combine incompatible states during concurrent updates.',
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
        'A read assembles a logically consistent view from several relation queries. Concurrent transactions can change parent or child rows between statements, while code assumes every part represents the same point in time.',
    consequences:
        '- Responses contain contradictory parent-child combinations or omit recently moved/deleted rows.\n- Decisions based on the assembled snapshot can violate domain assumptions.',
    detection:
        "- Trace a multi-query loading path (ORM split query, batch resolver or custom select pipeline) and its effective transaction isolation.\n- Reproduce a concurrent writer changing related data between query steps and inspect whether the combined result violates a documented snapshot invariant.\n- Do not flag ordinary multi-statement reads when eventual consistency is an accepted feature; validate the contract.\n- When an API's batch-get contract promises a consistent snapshot of several resources, read those resources under concurrent updates and verify that the returned set belongs to one allowed snapshot. This adds a public API consistency case to the split-query mechanism.",
    remediation:
        '- Use an appropriate snapshot/serializable transaction or restructure loading into a consistent query when the domain requires a point-in-time view.\n- Consider lock contention, isolation cost and buffering trade-offs before changing strategies.',
    exceptions:
        '- Eventual-consistency views, analytics and weakly consistent feeds may intentionally tolerate mixed-time results.',
    supportingPublications: [
        'designing-data-intensive-applications',
        'learn-microsoft-en-us-ef-core-querying-single-split-queries',
        'google-aip-231',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-google',
    'company-microsoft',
    'designing-data-intensive-applications',
] as const satisfies readonly SignalSetSlug[];
export default signal;
