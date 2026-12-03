import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-011.md; historical label DB-011 is not a database key. */
const signal = {
    slug: 'database-unnecessary-orm-change-tracking-in-read-only-hot-path',
    name: 'Unnecessary ORM Change Tracking in Read-Only Hot Path',
    summary:
        'A query materializes many tracked entities for read-only work, imposing measurable tracking overhead without a mutation need.',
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
        'A frequently used read-only query constructs tracked entities and maintains a change tracker even though those objects are never modified or saved in that unit of work.',
    consequences:
        '- Entity-tracking state increases memory and CPU cost for large read-heavy operations.\n- A long-lived context can accumulate unnecessary tracked objects and surprise later write paths.',
    detection:
        '- Trace query results and their use to confirm no tracked mutation, identity fixup, or unit-of-work semantics are required.\n- Compare provider-generated workload and measured allocations with read-only/no-tracking projections on realistic inputs; account for identity resolution, which may make tracking cheaper on highly duplicated graphs.\n- Report only when change tracking imposes material cost or unwanted side effects, not from the absence of a specific ORM method call.',
    remediation:
        '- Use read-only/no-tracking projections or a dedicated read context in hot paths; choose identity-resolution options if duplicate entity materialization matters.\n- Preserve tracking on paths that rely on SaveChanges, relationship fixup or identity semantics.',
    exceptions:
        '- Tracking can be optimal for duplicate-rich graphs, controlled updates or a deliberately short-lived unit of work.',
    supportingPublications: ['learn-microsoft-en-us-ef-core-querying-tracking'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-microsoft'] as const satisfies readonly SignalSetSlug[];
export default signal;
