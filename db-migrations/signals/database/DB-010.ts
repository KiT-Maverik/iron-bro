import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-010.md; historical label DB-010 is not a database key. */
const signal = {
    slug: 'database-database-client-instantiation-per-request',
    name: 'Database Client Instantiation Per Request',
    summary:
        'New ORM clients or pools are allocated repeatedly inside hot request handlers instead of following the intended lifecycle.',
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
        'Each invocation constructs an independent connection-pool-owning client without reuse or bounded lifecycle management, multiplying pools and consuming connection limits.',
    consequences: '- Exhausted database connections, idle pool accumulation and service instability.',
    detection:
        '- Trace actual database client and pool construction and teardown through HTTP handler, worker, process and serverless invocation lifecycles. Determine whether each new client owns new connections or delegates to a shared adapter/pool.\n- Estimate the maximum concurrent client/pool count per deployment instance, multiplied by connection limits, and compare it with database capacity; inspect idle pools, connection churn and resource cleanup under realistic concurrency.\n- Confirm a problematic unbounded lifecycle or material connection cost, not simply repeated calls to a constructor. Check runtime-specific advice for long-lived processes, hot reload, short-lived isolates and platforms with managed connection proxies.',
    remediation:
        '- Where supported, initialize and reuse a client or connection pool at the appropriate process/worker/application scope, with a bounded maximum size and explicit shutdown behavior. Avoid construction on each hot request when it creates independent pools.\n- For serverless or heavily scaled deployments, use provider-supported external/managed pooling or a connection strategy sized for peak concurrent instances; do not assume one process-global singleton eliminates connection growth across instances.\n- Verify under load that total established connections and idle pools remain within the database budget, while tenant isolation, transaction scoping and test teardown still behave correctly.',
    exceptions:
        '- Short-lived isolated clients can be appropriate for tests, separately authorized tenant contexts or maintenance work when connection ownership and cleanup are explicit.\n- A client facade instantiated on each request may be harmless if it does not allocate a fresh connection pool and delegates safely to a bounded shared pool.',
    supportingPublications: ['prisma-docs-orm-v7-prisma-client-setup-and-configuration-introduction', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-prisma', 'release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
