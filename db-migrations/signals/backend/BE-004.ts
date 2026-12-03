import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'retry-amplification-across-service-layers',
    name: 'Retry Amplification Across Service Layers',
    summary: 'Independent retry loops across a call chain multiply downstream attempts during failures.',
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
    problem: `An incoming call traverses several services, each retrying its dependency with a separate attempt budget. One failing database or remote call receives a multiplicative burst while its health is already degraded.`,
    consequences: `- Error recovery is delayed by retry-induced overload.
- Upstream deadlines and connection pools are exhausted while repeated work accumulates.`,
    detection: `- Map retry owners and maximum attempts through the actual call graph, SDKs, gateways and job queues.
- Calculate worst-case amplification at a failing dependency and compare against request deadlines and rate limits.
- Check whether built-in SDK retries already operate; do not flag deliberate bounded retries at a single controlled layer.
- Include SDK and generated-client retry defaults in the call graph: a service can amplify retries even when its own application code has no explicit retry loop.`,
    remediation: `- Consolidate retries at an appropriate boundary, apply total budgets/deadlines, backoff and per-client retry throttling.
- Treat non-retryable errors separately and instrument retry counts by cause.`,
    exceptions: `- Some independent layers legitimately retry distinct transient operations when cumulative attempts remain bounded and observable.`,
    supportingPublications: [
        'agent05-aws-builders-library-timeouts-retries-and-backoff-with-jitter-j4md22',
        'agent05-google-194-lieuu5',
        'release-it-1e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-amazon-aws',
    'company-google',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
