import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-020.md. No database-managed fields. */
const signal = {
    slug: 'optional-telemetry-failure-blocks-primary-business-work',
    name: 'Optional Telemetry Failure Blocks Primary Business Work',
    summary:
        'Failure or slowness of an auxiliary logging/metrics store delays or rejects user-facing transactions even though recording telemetry is not part of their contract.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A request synchronously persists logging, metrics or operational observation data to an external store and treats storage delay or failure as a business transaction failure. The auxiliary system becomes a mandatory dependency even though the business operation is valid without successful telemetry recording.',
    consequences:
        '- A monitoring-database outage triggers an avoidable customer-facing outage, retry amplification or worker pool exhaustion.\n- High-volume telemetry can reduce business throughput or introduce unacceptable tail latency when synchronous writes contend with primary resources.',
    detection:
        '- Trace telemetry emission paths from critical request handlers; inspect synchronous network calls, transaction membership, durable queue dependencies, deadlines and error propagation.\n- Inject telemetry backend unavailability or high latency and verify whether the user operation can still complete within its contract; confirm whether lost telemetry is acceptable or whether audit requirements make it truly mandatory.\n- Do not classify legally required, security-critical or transactional audit events as disposable observability. Determine durability and compliance requirements before changing behavior.',
    remediation:
        '- Decouple nonessential telemetry with bounded buffering and nonblocking export, sensible sampling/backpressure and explicit drop/error metrics; use platform-native async pipelines where appropriate.\n- For required audit data, define a durable, controlled transactional boundary and honest failure semantics instead of silently dropping required records.',
    exceptions:
        "- Payment, regulated audit or security evidence can legitimately be part of the operation's commit contract; bounded synchronous writes may be an accepted correctness requirement.",
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
