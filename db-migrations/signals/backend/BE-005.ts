import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'unbounded-outbound-dependency-wait',
    name: 'Unbounded Outbound Dependency Wait',
    summary: 'Remote calls have no effective end-to-end timeout or cancellation deadline.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `An HTTP, database or RPC client can wait indefinitely, or its configured socket timeout excludes DNS, connection establishment, TLS handshake or response transfer needed by the actual operation.`,
    consequences: `- Slow dependencies occupy threads, connections and request capacity.
- End-user request deadlines are exceeded even when nominal per-socket timeouts exist.`,
    detection: `- Identify the entire remote-call lifecycle and trace connect/read/overall timeouts, cancellation propagation and handler time budgets.
- Test stalled DNS/handshake, partial reads and long response scenarios; verify what the client library actually times.
- Avoid assuming every configured timeout is ineffective; check runtime defaults and infrastructure-enforced deadlines.`,
    remediation: `- Set and propagate realistic end-to-end deadlines and appropriate per-phase limits using well-tested client primitives.
- Pair deadlines with bounded retries and cancellation; tune values from representative latency distributions.`,
    exceptions: `- Long polling or streaming requests can run for extended periods when heartbeat, cancellation and resource bounds are explicit.`,
    supportingPublications: [
        'secure-by-design',
        'designing-data-intensive-applications',
        'agent05-aws-builders-library-timeouts-retries-and-backoff-with-jitter-j4md22',
        'release-it-1e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'designing-data-intensive-applications',
    'company-amazon-aws',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
